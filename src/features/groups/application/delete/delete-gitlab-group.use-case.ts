import { GitlabGroupRepositoryPort } from '../../domain/ports/gitlab-group.port.js'
import type { GitlabTokenRepositoryInterface } from '../../../gitlab/domain/interfaces/gitlab-token-repository.interface.js'
import axios from 'axios'

/**
 * Caso de uso para la eliminación de grupos de GitLab
 * Maneja la lógica de negocio para eliminar grupos, tanto locales como en GitLab
 */
export class DeleteGitlabGroupUseCase {
  /**
   * Constructor del caso de uso
   * @param {GitlabGroupRepositoryPort} gitlabGroupRepository - Repositorio de grupos de GitLab
   * @param {GitlabTokenRepositoryInterface} gitlabTokenRepository - Repositorio de tokens de GitLab
   */
  constructor(
    private readonly gitlabGroupRepository: GitlabGroupRepositoryPort,
    private readonly gitlabTokenRepository: GitlabTokenRepositoryInterface
  ) {}

  /**
   * Elimina un grupo de GitLab
   * @param {number} id - ID del grupo a eliminar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<void>}
   * @throws {Error} Si el grupo no existe o si hay error al eliminar en GitLab
   */
  async execute(id: number, userId: number): Promise<void> {
    // Verificar que el grupo existe
    const existingGroup = await this.gitlabGroupRepository.findById(id)
    if (!existingGroup) {
      throw new Error(`No se encontró el grupo con ID ${id}`)
    }

    // Verificar si tiene subgrupos
    const subGroups = await this.gitlabGroupRepository.findAll({ parentGroupId: id })
    if (subGroups.length > 0) {
      throw new Error(
        'No se puede eliminar un grupo que tiene subgrupos. Elimine primero los subgrupos.'
      )
    }

    // Si el grupo existe en GitLab, eliminarlo también allí
    if (existingGroup.gitlabId) {
      await this.deleteGroupInGitlab(existingGroup.gitlabId, userId)
    }

    // Eliminar de la base de datos local (soft delete)
    await this.gitlabGroupRepository.delete(id)
  }

  /**
   * Elimina un grupo en GitLab usando la API
   * @param {number} gitlabId - GitLab ID del grupo
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<void>}
   * @private
   */
  private async deleteGroupInGitlab(gitlabId: number, userId: number): Promise<void> {
    const token = await this.gitlabTokenRepository.findByUserId(userId)
    if (!token || !token.accessToken) {
      throw new Error('No se encontró un token de GitLab para este usuario')
    }

    try {
      await axios.delete(`https://gitlab.com/api/v4/groups/${gitlabId}`, {
        headers: {
          Authorization: `Bearer ${token.accessToken}`
        }
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al eliminar grupo en GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al eliminar grupo en GitLab')
    }
  }
}
