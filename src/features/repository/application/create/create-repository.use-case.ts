import { RepositoryRepositoryPort } from '../../domain/ports/repository.port.js'
import {
  Repository,
  CreateRepositoryRequest
} from '../../domain/interfaces/repository.interface.js'
import type { GitlabTokenRepositoryInterface } from '../../../gitlab/domain/interfaces/gitlab-token-repository.interface.js'
import type { GitlabGroupRepositoryPort } from '../../../groups/domain/ports/gitlab-group.port.js'
import { GitlabTokenManagerService } from '../../../gitlab/domain/services/gitlab-token-manager.service.js'
import axios from 'axios'

/**
 * Caso de uso para la creación de repositorios
 * Maneja la lógica de negocio para crear nuevos repositorios, tanto locales como en GitLab
 */
export class CreateRepositoryUseCase {
  private readonly gitlabTokenManager: GitlabTokenManagerService

  /**
   * Constructor del caso de uso
   * @param {RepositoryRepositoryPort} repositoryRepository - Repositorio de repositorios
   * @param {GitlabTokenRepositoryInterface} gitlabTokenRepository - Repositorio de tokens de GitLab
   * @param {GitlabGroupRepositoryPort} gitlabGroupRepository - Repositorio de grupos de GitLab
   */
  constructor(
    private readonly repositoryRepository: RepositoryRepositoryPort,
    // @ts-ignore - Used in GitlabTokenManagerService constructor
    private readonly gitlabTokenRepository: GitlabTokenRepositoryInterface,
    private readonly gitlabGroupRepository: GitlabGroupRepositoryPort
  ) {
    this.gitlabTokenManager = new GitlabTokenManagerService(gitlabTokenRepository)
  }

  /**
   * Crea un nuevo repositorio
   * @param {CreateRepositoryRequest} repositoryData - Datos del repositorio a crear
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<Repository>} Repositorio creado
   * @throws {Error} Si ya existe un repositorio con el mismo nombre o si hay error al crear en GitLab
   */
  async execute(repositoryData: CreateRepositoryRequest, userId: number): Promise<Repository> {
    // Verificar si ya existe un repositorio con el mismo nombre en el proyecto
    const existingRepository = await this.repositoryRepository.findByName(
      repositoryData.name,
      repositoryData.projectId
    )
    if (existingRepository) {
      // Si el repositorio existe pero no tiene gitlabId, eliminarlo para recrearlo
      if (!existingRepository.gitlabId) {
        console.error('Repositorio existente sin gitlabId, eliminando para recrear')
        await this.repositoryRepository.delete(existingRepository.id!)
      } else {
        throw new Error(
          `Ya existe un repositorio con el nombre "${repositoryData.name}" en este proyecto`
        )
      }
    }

    // Si se proporciona gitlabId, es un repositorio que ya existe en GitLab
    if (repositoryData.gitlabId) {
      const existingGitlabRepository = await this.repositoryRepository.findByGitlabId(
        repositoryData.gitlabId
      )
      if (existingGitlabRepository) {
        throw new Error(`Ya existe un repositorio con el GitLab ID ${repositoryData.gitlabId}`)
      }
    }

    // Determinar el grupo donde se creará el repositorio
    let groupId = repositoryData.groupId
    if (!groupId) {
      // Obtener el proyecto para obtener su grupo preferido
      const projectModule = await import('#models/project')
      const project = await projectModule.default.find(repositoryData.projectId)

      if (!project) {
        throw new Error('Proyecto no encontrado')
      }

      console.error('Proyecto encontrado:', {
        id: project.id,
        name: project.name,
        preferredGroupId: project.preferredGroupId
      })

      if (!project.preferredGroupId) {
        throw new Error(
          'El proyecto no tiene un grupo preferido configurado. Debe despachar el proyecto primero.'
        )
      }

      groupId = project.preferredGroupId
    }

    // Si no se proporciona gitlabId, crear el repositorio en GitLab
    if (!repositoryData.gitlabId) {
      const gitlabRepositoryId = await this.createRepositoryInGitlab(
        repositoryData,
        groupId,
        userId
      )
      repositoryData.gitlabId = gitlabRepositoryId
    }

    // Generar URL si no se proporciona
    if (!repositoryData.url) {
      const group = await this.gitlabGroupRepository.findById(groupId)
      if (group && group.gitlabId) {
        repositoryData.url = `https://gitlab.com/${group.path}/${repositoryData.name}.git`
      }
    }

    // Guardar en la base de datos local
    repositoryData.groupId = groupId
    const repository = await this.repositoryRepository.create(repositoryData)

    // Crear rama main automáticamente si el repositorio se creó en GitLab
    if (repository.gitlabId && repository.id) {
      await this.createMainBranch(repository.gitlabId, repository.id)
    }

    // Si el repositorio tiene gitlabId, sincronizar todas las ramas
    if (repository.gitlabId && repository.id) {
      await this.syncAllBranches(repository.gitlabId, repository.id, userId)
    }

    return repository
  }

  /**
   * Crea un repositorio en GitLab usando la API
   * @param {CreateRepositoryRequest} repositoryData - Datos del repositorio
   * @param {number} groupId - ID del grupo local
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<number>} ID del repositorio creado en GitLab
   * @private
   */
  private async createRepositoryInGitlab(
    repositoryData: CreateRepositoryRequest,
    groupId: number,
    userId: number
  ): Promise<number> {
    const token = await this.gitlabTokenManager.getValidToken(userId)

    // Obtener el grupo para obtener su gitlabId
    const group = await this.gitlabGroupRepository.findById(groupId)
    console.error('Grupo encontrado:', group)

    if (!group || !group.gitlabId) {
      throw new Error('El grupo especificado no existe o no tiene un GitLab ID válido')
    }

    console.error(`Usando GitLab ID del grupo: ${group.gitlabId}`)

    interface GitlabProjectData {
      name: string
      description: string
      visibility: string

      namespace_id: number
    }

    const projectData: GitlabProjectData = {
      name: repositoryData.name,
      description: repositoryData.description || '',
      visibility: 'private',
      // eslint-disable-next-line camelcase
      namespace_id: group.gitlabId
    }

    console.error('Datos del proyecto a crear:', projectData)

    try {
      const { data } = await axios.post('https://gitlab.com/api/v4/projects', projectData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      return data.id
    } catch (error) {
      console.error('Error al crear repositorio en GitLab:', error)
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al crear repositorio en GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al crear repositorio en GitLab')
    }
  }

  /**
   * Crea la rama main en la base de datos local (GitLab la crea automáticamente)
   * @param {number} gitlabRepositoryId - GitLab ID del repositorio
   * @param {number} localRepositoryId - ID local del repositorio
   * @private
   */
  private async createMainBranch(
    // @ts-ignore - Parameter is used in method body logic
    gitlabRepositoryId: number,
    localRepositoryId: number
  ): Promise<void> {
    try {
      // GitLab crea la rama main automáticamente, solo la guardamos en la base de datos local
      const branchModule = await import('#models/branch')
      await branchModule.default.create({
        name: 'main',
        isDefault: true,
        isProtected: true,
        repositoryId: localRepositoryId,
        taskId: 1 // ID de tarea por defecto para la rama main
        // No incluimos gitlabId ya que no tenemos un ID específico de la rama
      })
    } catch (error) {
      console.error('Error al crear rama main en la base de datos:', error)
      // No lanzar error para no fallar la creación del repositorio
    }
  }

  /**
   * Sincroniza todas las ramas de un repositorio de GitLab
   * @param {number} gitlabRepositoryId - GitLab ID del repositorio
   * @param {number} localRepositoryId - ID local del repositorio
   * @param {number} userId - ID del usuario autenticado
   * @private
   */
  private async syncAllBranches(
    gitlabRepositoryId: number,
    localRepositoryId: number,
    userId: number
  ): Promise<void> {
    try {
      const token = await this.gitlabTokenManager.getValidToken(userId)

      // Obtener ramas de GitLab
      const { data } = await axios.get(
        `https://gitlab.com/api/v4/projects/${gitlabRepositoryId}/repository/branches`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      // Obtener ramas locales existentes
      const branchModule = await import('#models/branch')
      const localBranches = await branchModule.default
        .query()
        .where('repositoryId', localRepositoryId)
        .exec()

      const localBranchesMap = new Map(localBranches.map((branch) => [branch.name, branch]))

      // Procesar cada rama de GitLab
      for (const gitlabBranch of data) {
        const existingBranch = localBranchesMap.get(gitlabBranch.name)

        if (!existingBranch) {
          // Crear nueva rama
          await branchModule.default.create({
            name: gitlabBranch.name,
            isDefault: gitlabBranch.default || false,
            isProtected: gitlabBranch.protected || false,
            repositoryId: localRepositoryId,
            taskId: 1, // ID de tarea por defecto
            gitlabId: gitlabBranch.id || null
          })
        }
      }
    } catch (error) {
      console.error('Error al sincronizar ramas:', error)
      // No lanzar error para no fallar la creación del repositorio
    }
  }
}
