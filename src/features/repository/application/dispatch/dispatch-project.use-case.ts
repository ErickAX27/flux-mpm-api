import { DispatchProjectRequest } from '../../domain/interfaces/repository.interface.js'
import type { GitlabGroupRepositoryPort } from '../../../groups/domain/ports/gitlab-group.port.js'
import { GitlabTokenManagerService } from '../../../gitlab/domain/services/gitlab-token-manager.service.js'
import type { Project } from '../../../projects/domain/interfaces/project.interface.js'
import axios from 'axios'
import GitlabGroup from '#models/gitlab_group'

/**
 * Interfaz para el payload de creación de grupo en GitLab
 */
interface GitlabGroupPayload {
  name: string
  path: string
  description: string
  visibility: string
  parent_id: number
}

/**
 * Caso de uso para despachar proyectos a repositorios
 * Crea un subgrupo exclusivo para el proyecto en GitLab
 */
export class DispatchProjectUseCase {
  /**
   * Constructor del caso de uso
   * @param {GitlabGroupRepositoryPort} gitlabGroupRepository - Repositorio de grupos de GitLab
   * @param {GitlabTokenManagerService} gitlabTokenManager - Servicio de gestión de tokens de GitLab
   */
  constructor(
    private readonly gitlabGroupRepository: GitlabGroupRepositoryPort,
    private readonly gitlabTokenManager: GitlabTokenManagerService
  ) {}

  /**
   * Despacha un proyecto creando un subgrupo exclusivo
   * @param {DispatchProjectRequest} dispatchData - Datos del despacho
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<{ groupId: number, gitlabGroupId: number }>} IDs del grupo creado
   * @throws {Error} Si hay error al crear el subgrupo en GitLab
   */
  async execute(
    dispatchData: DispatchProjectRequest,
    userId: number
  ): Promise<{ groupId: number; gitlabGroupId: number }> {
    // Obtener el proyecto para obtener su información
    const projectModule = await import('#models/project')
    const project = await projectModule.default.find(dispatchData.projectId)
    if (!project) {
      throw new Error('Proyecto no encontrado')
    }
    if (project.preferredGroup !== null && project.preferredGroup !== undefined) {
      throw new Error('Este grupo ya esta despachado')
    }

    // Obtener el grupo padre
    const parentGroup = await GitlabGroup.find(dispatchData.groupId)
    if (!parentGroup || !parentGroup.gitlabId) {
      throw new Error('El grupo padre no existe o no tiene un GitLab ID válido')
    }

    // Crear el subgrupo en GitLab
    const gitlabGroupId = await this.createSubgroupInGitlab(project, parentGroup.gitlabId, userId)

    // Crear el grupo en la base de datos local
    const groupData = {
      name: project.name,
      gitlabId: gitlabGroupId,
      path: this.generatePath(project.name),
      description: `Subgrupo exclusivo para el proyecto: ${project.name}`,
      visibility: 'private' as const,
      parentGroupId: dispatchData.groupId,
      workspaceId: project.workspaceId
    }

    const createdGroup = await this.gitlabGroupRepository.create(groupData)

    // Actualizar el proyecto con el grupo preferido
    project.preferredGroupId = createdGroup.id || null
    await project.save()

    return {
      groupId: createdGroup.id!,
      gitlabGroupId: gitlabGroupId
    }
  }

  /**
   * Crea un subgrupo en GitLab usando la API
   * @param {any} project - Proyecto
   * @param {number} parentGitlabGroupId - GitLab ID del grupo padre
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<number>} ID del subgrupo creado en GitLab
   * @private
   */
  private async createSubgroupInGitlab(
    project: Project,
    parentGitlabGroupId: number,
    userId: number
  ): Promise<number> {
    const accessToken = await this.gitlabTokenManager.getValidToken(userId)
    if (!accessToken) {
      throw new Error('No se pudo obtener un token válido de GitLab para este usuario')
    }

    const groupData: GitlabGroupPayload = {
      name: project.name,
      path: this.generatePath(project.name),
      description: `Subgrupo exclusivo para el proyecto: ${project.name}`,
      visibility: 'private',
      // eslint-disable-next-line camelcase
      parent_id: parentGitlabGroupId
    }

    try {
      const { data } = await axios.post('https://gitlab.com/api/v4/groups', groupData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      return data.id
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al crear subgrupo en GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al crear subgrupo en GitLab')
    }
  }

  /**
   * Genera un path válido para GitLab basado en el nombre
   * @param {string} name - Nombre del proyecto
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
