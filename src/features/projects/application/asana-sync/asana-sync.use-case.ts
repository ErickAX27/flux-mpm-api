import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import type { AsanaTokenRepositoryInterface } from '../../../asana/domain/interfaces/asana-token-repository.interface.js'
import type { AsanaProjectServiceInterface } from '../../../asana/domain/interfaces/asana-project-service.interface.js'
import type { AsanaObjectiveServiceInterface } from '../../../asana/domain/interfaces/asana-objective-service.interface.js'
import type {
  ReadObjectivePort,
  UpdateObjectivePort
} from '../../../objectives/domain/ports/objective.ports.js'
import axios from 'axios'

/**
 * Caso de uso para la sincronización de proyectos con Asana
 * Maneja la lógica de negocio para crear o actualizar proyectos y objetivos en Asana
 */
export class AsanaSyncUseCase {
  /**
   * Constructor del caso de uso
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos para realizar operaciones de base de datos
   * @param {AsanaTokenRepositoryInterface} asanaTokenRepository - Repositorio de tokens de Asana
   * @param {AsanaProjectServiceInterface} asanaProjectService - Servicio de proyectos de Asana
   * @param {AsanaObjectiveServiceInterface} asanaObjectiveService - Servicio de objetivos de Asana
   * @param {ReadObjectivePort & UpdateObjectivePort} objectiveRepository - Repositorio de objetivos
   */
  constructor(
    private readonly projectRepository: ProjectRepositoryPort,
    private readonly asanaTokenRepository: AsanaTokenRepositoryInterface,
    private readonly asanaProjectService: AsanaProjectServiceInterface,
    private readonly asanaObjectiveService: AsanaObjectiveServiceInterface,
    private readonly objectiveRepository: ReadObjectivePort & UpdateObjectivePort
  ) {}

  /**
   * Sincroniza un proyecto con Asana, incluyendo sus objetivos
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

    // Obtener el GID del usuario de Asana
    const userGid = await this.getUserAsanaGid(asanaToken.accessToken)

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

    // Sincronizar objetivos del proyecto
    await this.syncProjectObjectives(projectId, projectGid, asanaToken.accessToken, userGid)

    return updatedProject
  }

  /**
   * Obtiene el GID del usuario autenticado en Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @returns {Promise<string>} GID del usuario en Asana
   * @private
   */
  private async getUserAsanaGid(accessToken: string): Promise<string> {
    try {
      const response = await axios.get('https://app.asana.com/api/1.0/users/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })
      return response.data.data.gid
    } catch (error) {
      console.error('Error al obtener GID del usuario de Asana:', error)
      // Si no se puede obtener el GID del usuario, continuar sin assignee
      return ''
    }
  }

  /**
   * Sincroniza los objetivos de un proyecto con Asana
   * @param {number} projectId - ID del proyecto
   * @param {string} projectGid - GID del proyecto en Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} userGid - GID del usuario que será assignee de los objetivos
   * @private
   */
  private async syncProjectObjectives(
    projectId: number,
    projectGid: string,
    accessToken: string,
    userGid: string
  ): Promise<void> {
    // Obtener todos los objetivos del proyecto
    const objectives = await this.objectiveRepository.findByProjectId(projectId)

    // Obtener objetivos existentes en Asana para este proyecto
    const asanaObjectives = await this.asanaObjectiveService.getProjectObjectives(
      accessToken,
      projectGid
    )

    // Crear un mapa de objetivos de Asana por nombre para facilitar la búsqueda
    const asanaObjectivesMap = new Map(asanaObjectives.map((obj) => [obj.name, obj]))

    // Procesar cada objetivo del proyecto
    for (const objective of objectives) {
      // Crear el nombre del objetivo concatenando el código al principio
      const objectiveName = `${objective.code} ${objective.name}`
      const objectiveDescription = objective.objective

      // Verificar si el objetivo ya existe en Asana
      const existingAsanaObjective = asanaObjectivesMap.get(objectiveName)

      if (existingAsanaObjective) {
        // Si existe, actualizar el objetivo en Asana
        await this.asanaObjectiveService.updateObjective(
          accessToken,
          existingAsanaObjective.gid,
          objectiveName,
          objectiveDescription
        )

        // Actualizar el GID en la base de datos si no lo tiene
        if (!objective.objectiveGid) {
          await this.objectiveRepository.update(objective.id!, {
            objectiveGid: existingAsanaObjective.gid
          })
        }
      } else {
        // Si no existe, crear un nuevo objetivo en Asana con el assignee
        const objectiveGid = await this.asanaObjectiveService.createObjective(
          accessToken,
          projectGid,
          objectiveName,
          objectiveDescription,
          userGid
        )

        // Guardar el GID en la base de datos
        await this.objectiveRepository.update(objective.id!, {
          objectiveGid
        })
      }
    }
  }
}
