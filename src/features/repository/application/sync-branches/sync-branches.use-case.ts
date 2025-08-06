import { RepositoryRepositoryPort } from '../../domain/ports/repository.port.js'
import { BranchRepositoryPort } from '../../../branch/domain/ports/branch.port.js'
import type { GitlabTokenRepositoryInterface } from '../../../gitlab/domain/interfaces/gitlab-token-repository.interface.js'
import { GitlabTokenManagerService } from '../../../gitlab/domain/services/gitlab-token-manager.service.js'
import axios from 'axios'

/**
 * Caso de uso para sincronizar ramas de un repositorio de GitLab
 * Obtiene todas las ramas del repositorio en GitLab y las sincroniza con la base de datos local
 */
export class SyncBranchesUseCase {
  private readonly gitlabTokenManager: GitlabTokenManagerService

  /**
   * Constructor del caso de uso
   * @param {RepositoryRepositoryPort} repositoryRepository - Repositorio de repositorios
   * @param {BranchRepositoryPort} branchRepository - Repositorio de ramas
   * @param {GitlabTokenRepositoryInterface} gitlabTokenRepository - Repositorio de tokens de GitLab
   */
  constructor(
    private readonly repositoryRepository: RepositoryRepositoryPort,
    private readonly branchRepository: BranchRepositoryPort,
    // @ts-ignore - Used in GitlabTokenManagerService constructor
    private readonly gitlabTokenRepository: GitlabTokenRepositoryInterface
  ) {
    this.gitlabTokenManager = new GitlabTokenManagerService(gitlabTokenRepository)
  }

  /**
   * Sincroniza las ramas de un repositorio con GitLab
   * @param {number} repositoryId - ID del repositorio local
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<{ synced: number; created: number; updated: number }>} Resultado de la sincronización
   * @throws {Error} Si el repositorio no existe o no tiene gitlabId
   */
  async execute(
    repositoryId: number,
    userId: number
  ): Promise<{ synced: number; created: number; updated: number }> {
    // Obtener el repositorio
    const repository = await this.repositoryRepository.findById(repositoryId)
    if (!repository) {
      throw new Error('Repositorio no encontrado')
    }

    if (!repository.gitlabId) {
      throw new Error('El repositorio no tiene un GitLab ID válido')
    }

    // Obtener token de GitLab
    const token = await this.gitlabTokenManager.getValidToken(userId)

    // Obtener ramas de GitLab
    const gitlabBranches = await this.getGitlabBranches(repository.gitlabId, token)

    // Obtener ramas locales existentes
    const localBranches = await this.branchRepository.findByRepositoryId(repositoryId)
    const localBranchesMap = new Map(localBranches.map((branch) => [branch.name, branch]))

    let created = 0
    let updated = 0

    // Procesar cada rama de GitLab
    for (const gitlabBranch of gitlabBranches) {
      const existingBranch = localBranchesMap.get(gitlabBranch.name)

      if (existingBranch) {
        // Actualizar rama existente si es necesario
        const updatedBranch = await this.updateBranchIfNeeded(existingBranch, gitlabBranch)
        if (updatedBranch) {
          updated++
        }
      } else {
        // Crear nueva rama
        await this.createBranchFromGitlab(repositoryId, gitlabBranch)
        created++
      }
    }

    return {
      synced: gitlabBranches.length,
      created,
      updated
    }
  }

  /**
   * Obtiene las ramas de un repositorio de GitLab
   * @param {number} gitlabRepositoryId - ID del repositorio en GitLab
   * @param {string} token - Token de acceso de GitLab
   * @returns {Promise<GitlabBranch[]>} Lista de ramas de GitLab
   * @private
   */
  private async getGitlabBranches(
    gitlabRepositoryId: number,
    token: string
  ): Promise<GitlabBranch[]> {
    try {
      const { data } = await axios.get(
        `https://gitlab.com/api/v4/projects/${gitlabRepositoryId}/repository/branches`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      return data.map((branch: Record<string, unknown>) => ({
        name: branch.name as string,
        isDefault: branch.default as boolean,
        isProtected: branch.protected as boolean,
        gitlabId: (branch.id as number) || null
      }))
    } catch (error) {
      console.error('Error al obtener ramas de GitLab:', error)
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al obtener ramas de GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al obtener ramas de GitLab')
    }
  }

  /**
   * Actualiza una rama existente si es necesario
   * @param {any} existingBranch - Rama existente en la base de datos
   * @param existingBranch.isDefault - Indica si la rama es la rama por defecto
   * @param {GitlabBranch} gitlabBranch - Rama de GitLab
   * @param existingBranch.isProtected - Indica si la rama está protegida
   * @param existingBranch.gitlabId - ID de la rama en GitLab
   * @param existingBranch.id - ID de la rama en la base de datos
   * @returns {Promise<boolean>} True si se actualizó, false si no fue necesario
   * @private
   */
  private async updateBranchIfNeeded(
    existingBranch: {
      isDefault: boolean
      isProtected: boolean
      gitlabId?: number | null
      id?: number
    },
    gitlabBranch: GitlabBranch
  ): Promise<boolean> {
    const needsUpdate =
      existingBranch.isDefault !== gitlabBranch.isDefault ||
      existingBranch.isProtected !== gitlabBranch.isProtected ||
      existingBranch.gitlabId !== gitlabBranch.gitlabId

    if (needsUpdate) {
      await this.branchRepository.update(existingBranch.id!, {
        isDefault: gitlabBranch.isDefault,
        isProtected: gitlabBranch.isProtected,
        gitlabId: gitlabBranch.gitlabId || undefined
      })
      return true
    }

    return false
  }

  /**
   * Crea una nueva rama desde GitLab
   * @param {number} repositoryId - ID del repositorio local
   * @param {GitlabBranch} gitlabBranch - Rama de GitLab
   * @returns {Promise<void>}
   * @private
   */
  private async createBranchFromGitlab(
    repositoryId: number,
    gitlabBranch: GitlabBranch
  ): Promise<void> {
    // Obtener la tarea por defecto (taskId = 1) para ramas que no están asociadas a una tarea específica
    const defaultTaskId = 1

    await this.branchRepository.create({
      name: gitlabBranch.name,
      isDefault: gitlabBranch.isDefault,
      isProtected: gitlabBranch.isProtected,
      repositoryId,
      taskId: defaultTaskId,
      gitlabId: gitlabBranch.gitlabId || undefined
    })
  }
}

/**
 * Interfaz para representar una rama de GitLab
 */
interface GitlabBranch {
  name: string
  isDefault: boolean
  isProtected: boolean
  gitlabId: number | null
}
