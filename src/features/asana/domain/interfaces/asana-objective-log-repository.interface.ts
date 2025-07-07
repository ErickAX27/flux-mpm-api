import type AsanaObjectiveLog from '#models/asana_objective_log'
import { DateTime } from 'luxon'

/**
 * Interfaz para el repositorio de logs de objetivos de Asana.
 * Define los métodos necesarios para manejar los logs de eventos de Asana.
 */
export interface AsanaObjectiveLogRepositoryInterface {
  /**
   * Crea un nuevo registro de log de objetivo de Asana
   * @param data Datos del log a crear
   * @returns Promise con el log creado
   */
  create(data: {
    projectGid: string
    taskGid: string
    parentGid?: string | null
    action: string
    resourceType: string
    userGid?: string | null
    details?: string | null
    eventDate: DateTime
    objectiveId?: number | null
    projectId?: number | null
  }): Promise<AsanaObjectiveLog>

  /**
   * Obtiene todos los logs de un proyecto específico
   * @param projectGid GID del proyecto en Asana
   * @returns Promise con la lista de logs del proyecto
   */
  findByProjectGid(projectGid: string): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs de una tarea específica
   * @param taskGid GID de la tarea en Asana
   * @returns Promise con la lista de logs de la tarea
   */
  findByTaskGid(taskGid: string): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs de un objective específico
   * @param objectiveId ID del objective
   * @returns Promise con la lista de logs del objective
   */
  findByObjectiveId(objectiveId: number): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs de un project específico
   * @param projectId ID del project
   * @returns Promise con la lista de logs del project
   */
  findByProjectId(projectId: number): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs de un usuario específico
   * @param userGid GID del usuario en Asana
   * @returns Promise con la lista de logs del usuario
   */
  findByUserGid(userGid: string): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs de una acción específica
   * @param action Acción realizada (added, changed, deleted, etc.)
   * @returns Promise con la lista de logs de la acción
   */
  findByAction(action: string): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs de un tipo de recurso específico
   * @param resourceType Tipo de recurso (task, project, etc.)
   * @returns Promise con la lista de logs del tipo de recurso
   */
  findByResourceType(resourceType: string): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs en un rango de fechas
   * @param startDate Fecha de inicio
   * @param endDate Fecha de fin
   * @returns Promise con la lista de logs en el rango de fechas
   */
  findByDateRange(startDate: DateTime, endDate: DateTime): Promise<AsanaObjectiveLog[]>

  /**
   * Obtiene todos los logs con paginación
   * @param page Número de página
   * @param limit Límite de registros por página
   * @returns Promise con la lista paginada de logs
   */
  findAllPaginated(
    page?: number,
    limit?: number
  ): Promise<{
    data: AsanaObjectiveLog[]
    meta: {
      currentPage: number
      lastPage: number
      perPage: number
      total: number
    }
  }>

  /**
   * Elimina todos los logs de un proyecto específico
   * @param projectGid GID del proyecto en Asana
   * @returns Promise que se resuelve cuando se eliminan los logs
   */
  deleteByProjectGid(projectGid: string): Promise<void>

  /**
   * Elimina todos los logs de una tarea específica
   * @param taskGid GID de la tarea en Asana
   * @returns Promise que se resuelve cuando se eliminan los logs
   */
  deleteByTaskGid(taskGid: string): Promise<void>

  /**
   * Obtiene logs con relaciones cargadas
   * @param objectiveId ID del objective
   * @returns Promise con la lista de logs con relaciones
   */
  findByObjectiveIdWithRelations(objectiveId: number): Promise<AsanaObjectiveLog[]>
}
