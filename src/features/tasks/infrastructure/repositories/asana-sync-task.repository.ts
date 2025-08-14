import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import TaskModel from '#models/task'
import Objective from '#models/objective'

/**
 * Repositorio para la sincronización de tareas con Asana
 * Combina funcionalidades de lectura y actualización para la sincronización
 */
export class AsanaSyncTaskRepository implements TaskRepositoryPort {
  /**
   * Crea una nueva tarea
   * @param data - Datos de la tarea
   * @returns {Promise<unknown>} Tarea creada
   */
  async create(data: unknown): Promise<unknown> {
    return (await TaskModel.create(data as Record<string, unknown>)) as unknown
  }

  /**
   * Lista todas las tareas, opcionalmente filtradas por objetivo
   * @param objectiveId - ID del objetivo
   * @returns {Promise<unknown[]>} Lista de tareas
   */
  async findAll(objectiveId?: number): Promise<unknown[]> {
    const query = TaskModel.query().preload('categories')
    if (objectiveId) {
      query.where('objective_id', objectiveId)
    }
    return (await query) as unknown[]
  }

  /**
   * Busca una tarea por su ID
   * @param id - ID de la tarea
   * @returns {Promise<unknown>} Tarea encontrada o null
   */
  async findById(id: number): Promise<unknown> {
    return (await TaskModel.query().where('id', id).preload('categories').first()) as unknown
  }

  /**
   * Busca una tarea por su taskGid de Asana
   * @param taskGid - GID de la tarea en Asana
   * @returns {Promise<unknown>} Tarea encontrada o null
   */
  async findByTaskGid(taskGid: string): Promise<unknown> {
    return (await TaskModel.query()
      .where('task_gid', taskGid)
      .preload('categories')
      .first()) as unknown
  }

  /**
   * Busca todas las tareas de un proyecto
   * @param projectId - ID del proyecto
   * @returns {Promise<unknown[]>} Lista de tareas del proyecto
   */
  async findByProjectId(projectId: number): Promise<unknown[]> {
    return (await TaskModel.query()
      .join('objectives', 'tasks.objective_id', 'objectives.id')
      .where('objectives.project_id', projectId)
      .preload('categories')
      .select('tasks.*')) as unknown[]
  }

  /**
   * Actualiza una tarea existente
   * @param id - ID de la tarea
   * @param data - Datos a actualizar
   * @returns {Promise<unknown>} Tarea actualizada
   */
  async update(id: number, data: unknown): Promise<unknown> {
    const task = await TaskModel.findOrFail(id)
    task.merge(data as Record<string, unknown>)
    await task.save()
    return task as unknown
  }

  /**
   * Actualiza el estado de una tarea por su taskGid
   * @param taskGid - GID de la tarea en Asana
   * @returns {Promise<unknown | null>} Tarea actualizada o null si no existe
   */
  async updateStatus(taskGid: string): Promise<unknown | null> {
    const task = await TaskModel.query().where('task_gid', taskGid).first()
    if (!task) {
      return null
    }

    // Cambiar el estado: si está in_progress -> done, si está done -> in_progress
    const currentStatus = task.status
    const updatedStatus = currentStatus === 'in_progress' ? 'done' : 'in_progress'

    task.status = updatedStatus
    await task.save()

    return task as unknown
  }

  /**
   * Elimina una tarea por su ID
   * @param id - ID de la tarea
   * @returns {Promise<boolean>} true si se eliminó, false si no existe
   */
  async delete(id: number): Promise<boolean> {
    const task = await TaskModel.find(id)
    if (!task) return false
    await task.delete()
    return true
  }

  /**
   * Obtiene el código del objetivo asociado a la tarea
   * @param objectiveId - ID del objetivo
   * @returns {Promise<string>} Código del objetivo
   */
  async getObjectiveCode(objectiveId: number): Promise<string> {
    if (!objectiveId) return ''
    const objective = await Objective.find(objectiveId)
    return objective?.code || ''
  }

  /**
   * Cuenta cuántas tareas existen con el mismo padre y objetivo
   * @param parentTaskId - ID de la tarea padre
   * @param objectiveId - ID del objetivo
   * @returns {Promise<number>} Número de tareas
   */
  async countByParentAndObjective(
    parentTaskId: number | null,
    objectiveId: number | null
  ): Promise<number> {
    const query = TaskModel.query()
    if (parentTaskId) query.where('parent_task_id', parentTaskId)
    if (objectiveId) query.where('objective_id', objectiveId)
    return await query.count('* as total').then((r) => Number(r[0].$extras.total) || 0)
  }

  /**
   * Obtiene el siguiente número consecutivo para las tareas de un objetivo
   * @param objectiveId - ID del objetivo
   * @returns {Promise<number>} Siguiente número consecutivo
   */
  async getNextTaskNumber(objectiveId: number): Promise<number> {
    if (!objectiveId) return 1

    // Obtener todas las tareas del objetivo ordenadas por código descendente
    const tasks = await TaskModel.query()
      .where('objective_id', objectiveId)
      .whereNotNull('task_code')
      .orderBy('task_code', 'desc')
      .limit(1)

    if (tasks.length === 0) {
      return 1
    }

    const lastTask = tasks[0]
    if (!lastTask.taskCode) {
      return 1
    }

    // Extraer los últimos 4 dígitos del código de la tarea
    const match = lastTask.taskCode.match(/(\d{4})$/)
    if (!match) {
      return 1
    }

    const lastNumber = Number.parseInt(match[1], 10)
    return lastNumber + 1
  }
}
