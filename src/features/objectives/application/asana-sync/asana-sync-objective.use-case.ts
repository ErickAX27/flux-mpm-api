import type { AsanaTokenServiceInterface } from '../../../asana/domain/interfaces/asana-token-service.interface.js'
import type { AsanaObjectiveServiceInterface } from '../../../asana/domain/interfaces/asana-objective-service.interface.js'
import type { ProjectRepositoryPort } from '../../../projects/domain/ports/project.port.js'
import type { ReadObjectivePort, UpdateObjectivePort } from '../../domain/ports/objective.ports.js'
import axios from 'axios'

/**
 * Caso de uso para sincronizar objetivos con Asana
 * Maneja la lógica de negocio para sincronizar objetivos de un proyecto con Asana
 */
export class AsanaSyncObjectiveUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface
  private readonly asanaObjectiveService: AsanaObjectiveServiceInterface
  private readonly projectRepository: ProjectRepositoryPort
  private readonly objectiveRepository: ReadObjectivePort & UpdateObjectivePort

  /**
   * Constructor del caso de uso
   * @param {AsanaTokenServiceInterface} asanaTokenService - Servicio de tokens de Asana
   * @param {AsanaObjectiveServiceInterface} asanaObjectiveService - Servicio de objetivos de Asana
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos
   * @param {ReadObjectivePort & UpdateObjectivePort} objectiveRepository - Repositorio de objetivos
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    asanaObjectiveService: AsanaObjectiveServiceInterface,
    projectRepository: ProjectRepositoryPort,
    objectiveRepository: ReadObjectivePort & UpdateObjectivePort
  ) {
    this.asanaTokenService = asanaTokenService
    this.asanaObjectiveService = asanaObjectiveService
    this.projectRepository = projectRepository
    this.objectiveRepository = objectiveRepository
  }

  /**
   * Sincroniza los objetivos de un proyecto con Asana
   * @param {number} projectId - ID del proyecto cuyos objetivos se van a sincronizar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<void>} Promesa que resuelve cuando la sincronización está completa
   * @throws {Error} Si el token de Asana está expirado o no existe
   * @throws {Error} Si el proyecto no existe o no tiene GID de Asana
   */
  async execute(projectId: number, userId: number): Promise<void> {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Obtener el proyecto
    const project = await this.projectRepository.findById(projectId)
    if (!project) {
      throw new Error('Proyecto no encontrado')
    }

    // Verificar que el proyecto pertenece al usuario
    if (project.userId !== userId) {
      throw new Error('No tiene permisos para sincronizar este proyecto')
    }

    // Verificar que el proyecto tiene un GID de Asana
    if (!project.projectGid) {
      throw new Error(
        'El proyecto debe estar sincronizado con Asana antes de sincronizar sus objetivos'
      )
    }

    // Obtener el GID del usuario de Asana
    const userGid = await this.getUserAsanaGid(accessToken)

    // Sincronizar objetivos del proyecto
    await this.syncProjectObjectives(projectId, project.projectGid, accessToken, userGid)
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
