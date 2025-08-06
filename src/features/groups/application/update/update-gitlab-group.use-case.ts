import { GitlabGroupRepositoryPort } from '../../domain/ports/gitlab-group.port.js'
import {
  GitlabGroup,
  UpdateGitlabGroupRequest
} from '../../domain/interfaces/gitlab-group.interface.js'
import type { GitlabTokenRepositoryInterface } from '../../../gitlab/domain/interfaces/gitlab-token-repository.interface.js'
import axios from 'axios'

/**
 * Caso de uso para la actualización de grupos de GitLab
 * Maneja la lógica de negocio para actualizar grupos, tanto locales como en GitLab
 */
export class UpdateGitlabGroupUseCase {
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
   * Actualiza un grupo de GitLab
   * @param {number} id - ID del grupo a actualizar
   * @param {UpdateGitlabGroupRequest} updateData - Datos a actualizar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<GitlabGroup>} Grupo actualizado
   * @throws {Error} Si el grupo no existe o si hay error al actualizar en GitLab
   */
  async execute(
    id: number,
    updateData: UpdateGitlabGroupRequest,
    userId: number
  ): Promise<GitlabGroup> {
    // Verificar que el grupo existe
    const existingGroup = await this.gitlabGroupRepository.findById(id)
    if (!existingGroup) {
      throw new Error(`No se encontró el grupo con ID ${id}`)
    }

    // Si el grupo existe en GitLab, actualizarlo también allí
    if (existingGroup.gitlabId) {
      await this.updateGroupInGitlab(existingGroup.gitlabId, updateData, userId)
    }

    // Actualizar en la base de datos local
    const updatedGroup = await this.gitlabGroupRepository.update(id, updateData)
    return updatedGroup
  }

  /**
   * Actualiza un grupo en GitLab usando la API
   * @param {number} gitlabId - GitLab ID del grupo
   * @param {UpdateGitlabGroupRequest} updateData - Datos a actualizar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<void>}
   * @private
   */
  private async updateGroupInGitlab(
    gitlabId: number,
    updateData: UpdateGitlabGroupRequest,
    userId: number
  ): Promise<void> {
    const token = await this.gitlabTokenRepository.findByUserId(userId)
    if (!token || !token.accessToken) {
      throw new Error('No se encontró un token de GitLab para este usuario')
    }

    const groupData: {
      name?: string
      path?: string
      description?: string | null
      visibility?: string
    } = {}
    if (updateData.name) groupData.name = updateData.name
    if (updateData.path) groupData.path = updateData.path
    if (updateData.description !== undefined) groupData.description = updateData.description
    if (updateData.visibility) groupData.visibility = updateData.visibility

    // Solo enviar la petición si hay datos para actualizar
    if (Object.keys(groupData).length === 0) {
      return
    }

    try {
      await axios.put(`https://gitlab.com/api/v4/groups/${gitlabId}`, groupData, {
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          'Content-Type': 'application/json'
        }
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al actualizar grupo en GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al actualizar grupo en GitLab')
    }
  }
}
