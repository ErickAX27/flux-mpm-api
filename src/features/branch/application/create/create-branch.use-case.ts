import { BranchRepositoryPort } from '../../domain/ports/branch.port.js'
import { Branch, CreateBranchRequest } from '../../domain/interfaces/branch.interface.js'
import type { GitlabTokenRepositoryInterface } from '../../../gitlab/domain/interfaces/gitlab-token-repository.interface.js'
import type { RepositoryRepositoryPort } from '../../../repository/domain/ports/repository.port.js'
import { GitlabTokenManagerService } from '../../../gitlab/domain/services/gitlab-token-manager.service.js'
import axios from 'axios'

/**
 * Caso de uso para la creación de ramas
 * Maneja la lógica de negocio para crear nuevas ramas, tanto locales como en GitLab
 */
export class CreateBranchUseCase {
  private readonly gitlabTokenManager: GitlabTokenManagerService

  /**
   * Constructor del caso de uso
   * @param {BranchRepositoryPort} branchRepository - Repositorio de ramas
   * @param {GitlabTokenRepositoryInterface} gitlabTokenRepository - Repositorio de tokens de GitLab
   * @param {RepositoryRepositoryPort} repositoryRepository - Repositorio de repositorios
   */
  constructor(
    private branchRepository: BranchRepositoryPort,
    // @ts-ignore - Used in GitlabTokenManagerService constructor
    private gitlabTokenRepository: GitlabTokenRepositoryInterface,
    private repositoryRepository: RepositoryRepositoryPort
  ) {
    this.gitlabTokenManager = new GitlabTokenManagerService(gitlabTokenRepository)
  }

  /**
   * Crea una nueva rama
   * @param {CreateBranchRequest} branchData - Datos de la rama a crear
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<Branch>} Rama creada
   * @throws {Error} Si ya existe una rama con el mismo nombre o si hay error al crear en GitLab
   */
  async execute(branchData: CreateBranchRequest, userId: number): Promise<Branch> {
    // Verificar si ya existe una rama con el mismo nombre en el repositorio
    const existingBranch = await this.branchRepository.findByName(
      branchData.name,
      branchData.repositoryId
    )
    if (existingBranch) {
      throw new Error(`Ya existe una rama con el nombre "${branchData.name}" en este repositorio`)
    }

    // Obtener el repositorio para verificar que existe y obtener su gitlabId
    const repository = await this.repositoryRepository.findById(branchData.repositoryId)
    if (!repository) {
      throw new Error('Repositorio no encontrado')
    }

    if (!repository.gitlabId) {
      throw new Error('El repositorio no tiene un GitLab ID válido')
    }

    // Obtener la tarea solo si se proporciona taskId
    let task = null
    if (branchData.taskId) {
      const taskModule = await import('#models/task')
      task = await taskModule.default.find(branchData.taskId)
      if (!task) {
        throw new Error('Tarea no encontrada')
      }
    }

    // Si no se proporciona nombre, usar el código de la tarea o un nombre por defecto
    if (!branchData.name) {
      if (task && task.taskCode) {
        branchData.name = task.taskCode
      } else {
        throw new Error('Se debe proporcionar un nombre para la rama cuando no hay tarea asociada')
      }
    }

    // Si se proporciona baseBranchId, obtener la rama base
    let baseBranchName = 'main'
    if (branchData.baseBranchId) {
      const baseBranch = await this.branchRepository.findById(branchData.baseBranchId)
      if (!baseBranch) {
        throw new Error('Rama base no encontrada')
      }
      baseBranchName = baseBranch.name
    }

    // Crear la rama en GitLab
    await this.createBranchInGitlab(repository.gitlabId, branchData.name, baseBranchName, userId)

    // Guardar en la base de datos local
    const branchDataForDb = {
      name: branchData.name,
      isDefault: branchData.isDefault,
      isProtected: branchData.isProtected,
      repositoryId: branchData.repositoryId,
      taskId: branchData.taskId
    }
    const branch = await this.branchRepository.create(branchDataForDb)

    return branch
  }

  /**
   * Crea una rama en GitLab usando la API
   * @param {number} repositoryGitlabId - GitLab ID del repositorio
   * @param {string} branchName - Nombre de la rama
   * @param {string} baseBranchName - Nombre de la rama base
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<void>} No retorna ID ya que GitLab no proporciona un ID específico para ramas
   * @private
   */
  private async createBranchInGitlab(
    repositoryGitlabId: number,
    branchName: string,
    baseBranchName: string,
    userId: number
  ): Promise<void> {
    const token = await this.gitlabTokenManager.getValidToken(userId)

    try {
      await axios.post(
        `https://gitlab.com/api/v4/projects/${repositoryGitlabId}/repository/branches`,
        {
          branch: branchName,
          ref: baseBranchName
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )
      // No retornamos nada ya que GitLab no proporciona un ID específico para ramas
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al crear rama en GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al crear rama en GitLab')
    }
  }
}
