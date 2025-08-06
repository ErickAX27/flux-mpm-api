import { GitlabGroupRepositoryPort } from '../../domain/ports/gitlab-group.port.js'
import {
  GitlabGroup,
  CreateGitlabGroupRequest
} from '../../domain/interfaces/gitlab-group.interface.js'
import { GitlabGroupEntity } from '../../domain/entities/gitlab-group.entity.js'
import type { GitlabTokenRepositoryInterface } from '../../../gitlab/domain/interfaces/gitlab-token-repository.interface.js'
import { GitlabTokenManagerService } from '../../../gitlab/domain/services/gitlab-token-manager.service.js'
import axios from 'axios'

/**
 * Caso de uso para la creación de grupos de GitLab
 * Maneja la lógica de negocio para crear nuevos grupos, tanto locales como en GitLab
 */
export class CreateGitlabGroupUseCase {
  private readonly gitlabTokenManager: GitlabTokenManagerService

  /**
   * Constructor del caso de uso
   * @param {GitlabGroupRepositoryPort} gitlabGroupRepository - Repositorio de grupos de GitLab
   * @param {GitlabTokenRepositoryInterface} gitlabTokenRepository - Repositorio de tokens de GitLab
   */
  constructor(
    private readonly gitlabGroupRepository: GitlabGroupRepositoryPort,
    // @ts-ignore - Used in GitlabTokenManagerService constructor
    private readonly gitlabTokenRepository: GitlabTokenRepositoryInterface
  ) {
    this.gitlabTokenManager = new GitlabTokenManagerService(gitlabTokenRepository)
  }

  /**
   * Crea un nuevo grupo de GitLab
   * @param {CreateGitlabGroupRequest} groupData - Datos del grupo a crear
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<GitlabGroup>} Grupo creado
   * @throws {Error} Si ya existe un grupo con el mismo nombre o si hay error al crear en GitLab
   */
  async execute(groupData: CreateGitlabGroupRequest, userId: number): Promise<GitlabGroup> {
    // Verificar si ya existe un grupo con el mismo nombre en el workspace
    const existingGroup = await this.gitlabGroupRepository.findByName(
      groupData.name,
      groupData.workspaceId
    )
    if (existingGroup) {
      throw new Error(`Ya existe un grupo con el nombre "${groupData.name}" en este workspace`)
    }

    // Si se proporciona gitlabId, es un grupo que ya existe en GitLab
    if (groupData.gitlabId) {
      const existingGitlabGroup = await this.gitlabGroupRepository.findByGitlabId(
        groupData.gitlabId
      )
      if (existingGitlabGroup) {
        throw new Error(`Ya existe un grupo con el GitLab ID ${groupData.gitlabId}`)
      }
    }

    // Crear la entidad de dominio
    const groupEntity = new GitlabGroupEntity(
      groupData.name,
      groupData.path || this.generatePath(groupData.name),
      groupData.visibility || 'private',
      groupData.workspaceId,
      groupData.gitlabId,
      groupData.description,
      groupData.parentGroupId
    )

    // Si no se proporciona gitlabId, crear el grupo en GitLab
    if (!groupData.gitlabId) {
      const gitlabGroupId = await this.createGroupInGitlab(groupEntity, userId)
      groupEntity.setGitlabId(gitlabGroupId)
    }

    // Guardar en la base de datos local
    const groupEntityData = groupEntity.toJSON() as unknown as GitlabGroup
    const group = await this.gitlabGroupRepository.create(groupEntityData)
    return group
  }

  /**
   * Crea un grupo en GitLab usando la API
   * @param {GitlabGroupEntity} groupEntity - Entidad del grupo
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<number>} ID del grupo creado en GitLab
   * @private
   */
  private async createGroupInGitlab(
    groupEntity: GitlabGroupEntity,
    userId: number
  ): Promise<number> {
    console.error('[CreateGitlabGroupUseCase] Iniciando creación de grupo en GitLab')
    console.error(`[CreateGitlabGroupUseCase] Usuario ID: ${userId}`)

    const token = await this.gitlabTokenManager.getValidToken(userId)
    console.error(`[CreateGitlabGroupUseCase] Token obtenido: ${token ? 'SÍ' : 'NO'}`)
    console.error(
      `[CreateGitlabGroupUseCase] Token (primeros 10 chars): ${token?.substring(0, 10)}...`
    )

    const groupData: {
      name: string
      path: string
      description: string
      visibility: string
      parent_id?: number
    } = {
      name: groupEntity.name,
      path: groupEntity.path,
      description: groupEntity.description || '',
      visibility: groupEntity.visibility
    }

    // Si es un subgrupo, obtener el gitlabId del grupo padre
    if (groupEntity.isSubgroup() && groupEntity.parentGroupId) {
      const parentGroup = await this.gitlabGroupRepository.findById(groupEntity.parentGroupId)
      if (!parentGroup || !parentGroup.gitlabId) {
        throw new Error('El grupo padre no existe o no tiene un GitLab ID válido')
      }
      // eslint-disable-next-line camelcase
      groupData.parent_id = parentGroup.gitlabId
    }

    console.error('[CreateGitlabGroupUseCase] Datos del grupo a crear:', groupData)
    console.error('[CreateGitlabGroupUseCase] Enviando petición a GitLab...')

    try {
      const { data } = await axios.post('https://gitlab.com/api/v4/groups', groupData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      console.error('[CreateGitlabGroupUseCase] Grupo creado exitosamente en GitLab')
      console.error(`[CreateGitlabGroupUseCase] GitLab Group ID: ${data.id}`)

      return data.id
    } catch (error) {
      console.error('[CreateGitlabGroupUseCase] Error al crear grupo en GitLab:', error)

      if (axios.isAxiosError(error)) {
        console.error('[CreateGitlabGroupUseCase] Detalles del error Axios:')
        console.error(`[CreateGitlabGroupUseCase] Status: ${error.response?.status}`)
        console.error(`[CreateGitlabGroupUseCase] Status Text: ${error.response?.statusText}`)
        console.error('[CreateGitlabGroupUseCase] Data:', error.response?.data)
        console.error('[CreateGitlabGroupUseCase] Headers:', error.response?.headers)

        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al crear grupo en GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al crear grupo en GitLab')
    }
  }

  /**
   * Genera un path válido para GitLab basado en el nombre
   * @param {string} name - Nombre del grupo
   * @returns {string} Path generado
   * @private
   */
  private generatePath(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
  }
}
