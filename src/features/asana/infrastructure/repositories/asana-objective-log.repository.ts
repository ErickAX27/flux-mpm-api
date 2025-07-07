import AsanaObjectiveLog from '#models/asana_objective_log'
import type { AsanaObjectiveLogRepositoryInterface } from '../../domain/interfaces/asana-objective-log-repository.interface.js'
import { DateTime } from 'luxon'

/**
 * Repositorio para manejar los logs de objetivos de Asana
 * Implementa las operaciones de base de datos para los logs de eventos de Asana
 */
export class AsanaObjectiveLogRepository implements AsanaObjectiveLogRepositoryInterface {
  /**
   * Crea un nuevo registro de log de objetivo de Asana
   * @param data Objeto con los datos del log a crear
   * @param data.projectGid GID del proyecto en Asana
   * @param data.taskGid GID de la tarea en Asana
   * @param data.parentGid GID del recurso padre (opcional)
   * @param data.action Acción realizada (added, changed, deleted, etc.)
   * @param data.resourceType Tipo de recurso (task, project, etc.)
   * @param data.userGid GID del usuario (opcional)
   * @param data.details Detalles adicionales (opcional)
   * @param data.eventDate Fecha del evento
   * @param data.objectiveId ID del objective (opcional)
   * @param data.projectId ID del project (opcional)
   * @returns Promise con el log creado
   */
  async create(data: {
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
  }): Promise<AsanaObjectiveLog> {
    return await AsanaObjectiveLog.create(data)
  }

  /**
   * Obtiene todos los logs de un proyecto específico
   * @param projectGid GID del proyecto en Asana
   * @returns Promise con la lista de logs del proyecto
   */
  async findByProjectGid(projectGid: string): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query()
      .where('project_gid', projectGid)
      .orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs de una tarea específica
   * @param taskGid GID de la tarea en Asana
   * @returns Promise con la lista de logs de la tarea
   */
  async findByTaskGid(taskGid: string): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query().where('task_gid', taskGid).orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs de un objective específico
   * @param objectiveId ID del objective
   * @returns Promise con la lista de logs del objective
   */
  async findByObjectiveId(objectiveId: number): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query()
      .where('objective_id', objectiveId)
      .orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs de un project específico
   * @param projectId ID del project
   * @returns Promise con la lista de logs del project
   */
  async findByProjectId(projectId: number): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query()
      .where('project_id', projectId)
      .preload('objective')
      .preload('project')
      .orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs de un usuario específico
   * @param userGid GID del usuario en Asana
   * @returns Promise con la lista de logs del usuario
   */
  async findByUserGid(userGid: string): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query().where('user_gid', userGid).orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs de una acción específica
   * @param action Acción realizada (added, changed, deleted, etc.)
   * @returns Promise con la lista de logs de la acción
   */
  async findByAction(action: string): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query().where('action', action).orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs de un tipo de recurso específico
   * @param resourceType Tipo de recurso (task, project, etc.)
   * @returns Promise con la lista de logs del tipo de recurso
   */
  async findByResourceType(resourceType: string): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query()
      .where('resource_type', resourceType)
      .orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs en un rango de fechas
   * @param startDate Fecha de inicio
   * @param endDate Fecha de fin
   * @returns Promise con la lista de logs en el rango de fechas
   */
  async findByDateRange(startDate: DateTime, endDate: DateTime): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query()
      .whereBetween('event_date', [startDate.toISO() ?? '', endDate.toISO() ?? ''])
      .orderBy('event_date', 'desc')
  }

  /**
   * Obtiene todos los logs con paginación
   * @param page Número de página
   * @param limit Límite de registros por página
   * @returns Promise con la lista paginada de logs
   */
  async findAllPaginated(
    page: number = 1,
    limit: number = 50
  ): Promise<{
    data: AsanaObjectiveLog[]
    meta: {
      currentPage: number
      lastPage: number
      perPage: number
      total: number
    }
  }> {
    const query = AsanaObjectiveLog.query().orderBy('event_date', 'desc')
    const result = await query.paginate(page, limit)

    return {
      data: result.all(),
      meta: {
        currentPage: result.getMeta().currentPage,
        lastPage: result.getMeta().lastPage,
        perPage: result.getMeta().perPage,
        total: result.getMeta().total
      }
    }
  }

  /**
   * Elimina todos los logs de un proyecto específico
   * @param projectGid GID del proyecto en Asana
   * @returns Promise que se resuelve cuando se eliminan los logs
   */
  async deleteByProjectGid(projectGid: string): Promise<void> {
    await AsanaObjectiveLog.query().where('project_gid', projectGid).delete()
  }

  /**
   * Elimina todos los logs de una tarea específica
   * @param taskGid GID de la tarea en Asana
   * @returns Promise que se resuelve cuando se eliminan los logs
   */
  async deleteByTaskGid(taskGid: string): Promise<void> {
    await AsanaObjectiveLog.query().where('task_gid', taskGid).delete()
  }

  /**
   * Obtiene logs con relaciones cargadas
   * @param objectiveId ID del objective
   * @returns Promise con la lista de logs con relaciones
   */
  async findByObjectiveIdWithRelations(objectiveId: number): Promise<AsanaObjectiveLog[]> {
    return await AsanaObjectiveLog.query()
      .where('objective_id', objectiveId)
      .preload('objective')
      .preload('project')
      .orderBy('event_date', 'desc')
  }
}
