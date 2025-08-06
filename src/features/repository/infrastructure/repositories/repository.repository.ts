import { RepositoryRepositoryPort } from '../../domain/ports/repository.port.js'
import {
  Repository,
  RepositoryFilters,
  CreateRepositoryRequest,
  UpdateRepositoryRequest,
  AddDeveloperRequest,
  RemoveDeveloperRequest,
  Developer
} from '../../domain/interfaces/repository.interface.js'
import RepositoryModel from '#models/repository'
import RepositoryDeveloperModel from '#models/repository_developer'
import DeveloperModel from '#models/developer'
import { GitlabTokenManagerService } from '../../../gitlab/domain/services/gitlab-token-manager.service.js'
import type { GitlabTokenRepositoryInterface } from '../../../gitlab/domain/interfaces/gitlab-token-repository.interface.js'
import axios from 'axios'
import { DateTime } from 'luxon'

/**
 * Implementación del repositorio de repositorios.
 * Maneja las operaciones de base de datos para repositorios y la integración con GitLab.
 */
export class RepositoryRepository implements RepositoryRepositoryPort {
  private readonly gitlabTokenManager: GitlabTokenManagerService

  /**
   * Crea una instancia del repositorio de repositorios.
   * @param gitlabTokenRepository Repositorio para obtener tokens de GitLab
   */
  constructor(
    // @ts-ignore - Used in GitlabTokenManagerService constructor
    private readonly gitlabTokenRepository: GitlabTokenRepositoryInterface
  ) {
    this.gitlabTokenManager = new GitlabTokenManagerService(gitlabTokenRepository)
  }

  /**
   * Crea un nuevo repositorio
   * @param {CreateRepositoryRequest} repository - Datos del repositorio a crear
   * @returns {Promise<Repository>} Repositorio creado
   */
  async create(repository: CreateRepositoryRequest): Promise<Repository> {
    const repositoryData = {
      ...repository,
      gitlabId: repository.gitlabId || undefined
    }
    const createdRepository = await RepositoryModel.create(repositoryData)
    return this.mapToInterface(createdRepository)
  }

  /**
   * Obtiene todos los repositorios con filtros opcionales
   * @param {RepositoryFilters} filters - Filtros opcionales
   * @returns {Promise<Repository[]>} Lista de repositorios
   */
  async findAll(filters?: RepositoryFilters): Promise<Repository[]> {
    const query = RepositoryModel.query()

    if (filters?.projectId) {
      query.where('projectId', filters.projectId)
    }

    if (filters?.groupId) {
      query.where('groupId', filters.groupId)
    }

    const repositories = await query.preload('project').preload('gitlabGroup').exec()

    return repositories.map((repo) => this.mapToInterface(repo))
  }

  /**
   * Obtiene un repositorio por su ID
   * @param {number} id - ID del repositorio
   * @returns {Promise<Repository | null>} Repositorio encontrado o null
   */
  async findById(id: number): Promise<Repository | null> {
    const repository = await RepositoryModel.find(id)
    if (!repository) return null

    await repository.load('project')
    await repository.load('gitlabGroup')
    return this.mapToInterface(repository)
  }

  /**
   * Actualiza un repositorio
   * @param {number} id - ID del repositorio a actualizar
   * @param {UpdateRepositoryRequest} repository - Datos a actualizar
   * @returns {Promise<Repository>} Repositorio actualizado
   */
  async update(id: number, repository: UpdateRepositoryRequest): Promise<Repository> {
    const existingRepository = await RepositoryModel.findOrFail(id)
    existingRepository.merge(repository)
    await existingRepository.save()

    await existingRepository.load('project')
    await existingRepository.load('gitlabGroup')
    return this.mapToInterface(existingRepository)
  }

  /**
   * Elimina un repositorio (soft delete)
   * @param {number} id - ID del repositorio a eliminar
   * @returns {Promise<void>}
   */
  async delete(id: number): Promise<void> {
    const repository = await RepositoryModel.findOrFail(id)
    await repository.delete()
  }

  /**
   * Obtiene un repositorio por su nombre en un proyecto específico
   * @param {string} name - Nombre del repositorio
   * @param {number} projectId - ID del proyecto
   * @returns {Promise<Repository | null>} Repositorio encontrado o null
   */
  async findByName(name: string, projectId: number): Promise<Repository | null> {
    const repository = await RepositoryModel.query()
      .where('name', name)
      .where('projectId', projectId)
      .first()

    if (!repository) return null

    await repository.load('project')
    await repository.load('gitlabGroup')
    return this.mapToInterface(repository)
  }

  /**
   * Obtiene un repositorio por su GitLab ID
   * @param {number} gitlabId - GitLab ID del repositorio
   * @returns {Promise<Repository | null>} Repositorio encontrado o null
   */
  async findByGitlabId(gitlabId: number): Promise<Repository | null> {
    const repository = await RepositoryModel.query().where('gitlabId', gitlabId).first()

    if (!repository) return null

    await repository.load('project')
    await repository.load('gitlabGroup')
    return this.mapToInterface(repository)
  }

  /**
   * Obtiene todos los repositorios de un proyecto
   * @param {number} projectId - ID del proyecto
   * @returns {Promise<Repository[]>} Lista de repositorios
   */
  async findByProjectId(projectId: number): Promise<Repository[]> {
    const repositories = await RepositoryModel.query()
      .where('projectId', projectId)
      .preload('project')
      .preload('gitlabGroup')
      .exec()

    return repositories.map((repo) => this.mapToInterface(repo))
  }

  /**
   * Agrega un desarrollador a un repositorio
   * @param {AddDeveloperRequest} request - Datos de la solicitud
   * @param {number} userId - ID del usuario que realiza la operación
   * @returns {Promise<void>}
   */
  async addDeveloper(request: AddDeveloperRequest, userId: number): Promise<void> {
    // Verificar que el repositorio existe
    const repository = await RepositoryModel.findOrFail(request.repositoryId)

    // Verificar que el desarrollador existe
    const developer = await DeveloperModel.findOrFail(request.developerId)

    // Verificar que no esté ya agregado
    const existingRelation = await RepositoryDeveloperModel.query()
      .where('repositoryId', request.repositoryId)
      .where('developerId', request.developerId)
      .first()

    if (existingRelation) {
      throw new Error('El desarrollador ya está agregado a este repositorio')
    }

    // Si el desarrollador tiene gitlabUserId y el repositorio tiene gitlabId, agregar primero a GitLab
    if (developer.gitlabUserId && repository.gitlabId) {
      try {
        await this.addDeveloperToGitlabRepository(
          repository.gitlabId,
          developer.gitlabUserId,
          request.role || undefined,
          userId,
          request.expirationDate || undefined
        )
      } catch (error) {
        console.error('Error al agregar desarrollador a GitLab:', error)
        throw new Error(`Error al agregar desarrollador a GitLab: ${error.message}`)
      }
    }

    // Solo si GitLab fue exitoso (o no es necesario), crear la relación en la base de datos
    await RepositoryDeveloperModel.create({
      repositoryId: request.repositoryId,
      developerId: request.developerId,
      role: request.role || null,
      expirationDate: request.expirationDate || null
    })
  }

  /**
   * Agrega un desarrollador como colaborador en GitLab
   * @param {number} gitlabRepositoryId - GitLab ID del repositorio
   * @param {number} gitlabUserId - GitLab ID del usuario
   * @param {string} role - Rol del desarrollador
   * @param {number} userId - ID del usuario que realiza la operación
   * @param {DateTime} expirationDate - Fecha de expiración (opcional)
   * @private
   */
  private async addDeveloperToGitlabRepository(
    gitlabRepositoryId: number,
    gitlabUserId: number,
    role?: string,
    userId?: number,
    expirationDate?: DateTime
  ): Promise<void> {
    try {
      // Obtener token válido usando el token manager
      const token = await this.gitlabTokenManager.getValidToken(userId || 1)

      // Mapear roles de la API a niveles de acceso de GitLab
      const accessLevel = this.mapRoleToGitlabAccessLevel(role)

      // Preparar datos para GitLab
      interface GitlabMemberData {
        user_id: number
        access_level: number
        expires_at?: string
      }
      const gitlabData: GitlabMemberData = {
        // eslint-disable-next-line camelcase
        user_id: gitlabUserId,
        // eslint-disable-next-line camelcase
        access_level: accessLevel
      }

      // Agregar fecha de expiración si se proporciona
      if (expirationDate) {
        // GitLab espera formato YYYY-MM-DD (ISO 8601)
        // eslint-disable-next-line camelcase
        gitlabData.expires_at = expirationDate.toFormat('yyyy-MM-dd')
      }

      await axios.post(
        `https://gitlab.com/api/v4/projects/${gitlabRepositoryId}/members`,
        gitlabData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
    } catch (error) {
      console.error('Error al agregar desarrollador como colaborador en GitLab:', error)
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error_description || error.message
        throw new Error(`Error al agregar desarrollador a GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al agregar desarrollador a GitLab')
    }
  }

  /**
   * Mapea roles de la API a niveles de acceso de GitLab
   * @param {string} role - Rol del desarrollador
   * @returns {number} Nivel de acceso de GitLab
   * @private
   */
  private mapRoleToGitlabAccessLevel(role?: string): number {
    switch (role) {
      case 'guest':
        return 10
      case 'reporter':
        return 20
      case 'developer':
        return 30
      case 'maintainer':
        return 40
      case 'owner':
        return 50
      default:
        return 30 // developer por defecto
    }
  }

  /**
   * Remueve un desarrollador de un repositorio
   * @param {RemoveDeveloperRequest} request - Datos de la solicitud
   * @param {number} userId - ID del usuario que realiza la operación
   * @returns {Promise<void>}
   */
  async removeDeveloper(request: RemoveDeveloperRequest, userId: number): Promise<void> {
    const relation = await RepositoryDeveloperModel.query()
      .where('repositoryId', request.repositoryId)
      .where('developerId', request.developerId)
      .first()

    if (!relation) {
      throw new Error('El desarrollador no está agregado a este repositorio')
    }

    // También remover de GitLab si es necesario
    const repository = await RepositoryModel.find(request.repositoryId)
    const developer = await DeveloperModel.find(request.developerId)

    if (repository?.gitlabId && developer?.gitlabUserId) {
      try {
        await this.removeDeveloperFromGitlabRepository(
          repository.gitlabId,
          developer.gitlabUserId,
          userId
        )
      } catch (error) {
        console.error('Error al remover desarrollador de GitLab:', error)
        // No lanzar error para no fallar la operación local
      }
    }

    // Eliminar la relación usando soft delete
    await relation.delete()
  }

  /**
   * Remueve un desarrollador como colaborador en GitLab
   * @param {number} gitlabRepositoryId - GitLab ID del repositorio
   * @param {number} gitlabUserId - GitLab ID del usuario
   * @param {number} userId - ID del usuario que realiza la operación
   * @private
   */
  private async removeDeveloperFromGitlabRepository(
    gitlabRepositoryId: number,
    gitlabUserId: number,
    userId: number
  ): Promise<void> {
    try {
      // Obtener token válido usando el token manager
      const token = await this.gitlabTokenManager.getValidToken(userId)

      await axios.delete(
        `https://gitlab.com/api/v4/projects/${gitlabRepositoryId}/members/${gitlabUserId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
    } catch (error) {
      console.error('Error al remover desarrollador como colaborador en GitLab:', error)
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.error_description || error.message
        throw new Error(`Error al remover desarrollador de GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al remover desarrollador de GitLab')
    }
  }

  /**
   * Obtiene los desarrolladores de un repositorio
   * @param {number} repositoryId - ID del repositorio
   * @returns {Promise<any[]>} Lista de desarrolladores
   */
  async getRepositoryDevelopers(repositoryId: number): Promise<Developer[]> {
    const relations = await RepositoryDeveloperModel.query()
      .where('repositoryId', repositoryId)
      .preload('developer', (query) => {
        query.preload('person')
      })
      .exec()

    return relations.map((relation) => ({
      id: relation.developer.id,
      personId: relation.developer.personId,
      gitlabUserId: relation.developer.gitlabUserId,
      role: relation.role,
      expirationDate: relation.expirationDate,
      person: relation.developer.person
        ? {
            id: relation.developer.person.id,
            name: `${relation.developer.person.firstName} ${relation.developer.person.lastName}`,
            email: relation.developer.person.personalEmail || ''
          }
        : undefined
    }))
  }

  /**
   * Mapea el modelo de Lucid a la interfaz de dominio
   * @param {any} model - Modelo de Lucid
   * @returns {Repository} Interfaz de dominio
   * @private
   */
  private mapToInterface(model: RepositoryModel): Repository {
    return {
      id: model.id,
      gitlabId: model.gitlabId,
      name: model.name,
      url: model.url,
      description: model.description,
      projectId: model.projectId,
      groupId: model.groupId,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
      deletedAt: model.deletedAt,
      project: model.project
        ? {
            id: model.project.id,
            name: model.project.name,
            code: model.project.code,
            preferredGroupId: model.project.preferredGroupId
          }
        : undefined,
      gitlabGroup: model.gitlabGroup
        ? {
            id: model.gitlabGroup.id,
            name: model.gitlabGroup.name,
            gitlabId: model.gitlabGroup.gitlabId,
            path: model.gitlabGroup.path
          }
        : undefined
    }
  }
}
