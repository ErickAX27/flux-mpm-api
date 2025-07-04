import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import TaskModel from '#models/task'
import Objective from '#models/objective'

/**
 * Repositorio para la creación y gestión de tareas
 */
export class TaskRepository implements TaskRepositoryPort {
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
}
