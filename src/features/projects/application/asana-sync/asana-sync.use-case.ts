import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import type { AsanaTokenRepositoryInterface } from '../../../asana/domain/interfaces/asana-token-repository.interface.js'
import type { AsanaProjectServiceInterface } from '../../../asana/domain/interfaces/asana-project-service.interface.js'

/**
 * Caso de uso para la sincronización de proyectos con Asana
 * Maneja la lógica de negocio para crear o actualizar proyectos en Asana
 */
export class AsanaSyncUseCase {
  /**
   * Constructor del caso de uso
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos para realizar operaciones de base de datos
   * @param {AsanaTokenRepositoryInterface} asanaTokenRepository - Repositorio de tokens de Asana
   * @param {AsanaProjectServiceInterface} asanaProjectService - Servicio de proyectos de Asana
   */
  constructor(
    private readonly projectRepository: ProjectRepositoryPort,
    private readonly asanaTokenRepository: AsanaTokenRepositoryInterface,
    private readonly asanaProjectService: AsanaProjectServiceInterface
  ) {}

  /**
   * Sincroniza un proyecto con Asana
   * @param {number} projectId - ID del proyecto a sincronizar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<Project>} Proyecto actualizado con el GID de Asana
   * @throws {Error} Si el token de Asana está expirado o no existe
   * @throws {Error} Si el proyecto no existe
   */
  async execute(projectId: number, userId: number): Promise<Project> {
    // Obtener el token de Asana del usuario
    const asanaToken = await this.asanaTokenRepository.findByUserId(userId)
    if (!asanaToken) {
      throw new Error('No se encontró un token de Asana para este usuario')
    }

    // Verificar si el token está expirado
    if (this.asanaProjectService.isTokenExpired(asanaToken.expiresAt)) {
      throw new Error('El token de Asana ha expirado. Por favor, refresque su sesión de Asana')
    }

    // Obtener el proyecto
    const project = await this.projectRepository.findById(projectId)
    if (!project) {
      throw new Error('Proyecto no encontrado')
    }

    // Verificar que el proyecto pertenece al usuario
    if (project.userId !== userId) {
      throw new Error('No tiene permisos para sincronizar este proyecto')
    }

    // Obtener el workspace ID del servicio
    const workspaceId = this.asanaProjectService.getWorkspaceId()

    let projectGid: string

    // Si el proyecto ya tiene un GID, actualizarlo en Asana
    if (project.projectGid) {
      projectGid = await this.asanaProjectService.updateProject(
        asanaToken.accessToken,
        project.projectGid,
        project.name,
        project.description || ''
      )
    } else {
      // Si no tiene GID, crear un nuevo proyecto en Asana
      projectGid = await this.asanaProjectService.createProject(
        asanaToken.accessToken,
        project.name,
        project.description || '',
        workspaceId
      )
    }

    // Actualizar el proyecto con el GID de Asana
    const updatedProject = await this.projectRepository.update(projectId, {
      projectGid
    })

    return updatedProject
  }
}
