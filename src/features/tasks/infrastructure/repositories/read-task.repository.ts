import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import TaskModel from '#models/task'
import Objective from '#models/objective'

/**
 * Repositorio para la lectura de tareas
 */
export class ReadTaskRepository implements TaskRepositoryPort {
  /**
   * Método no implementado para crear tareas en este repositorio
   * @param data - Datos de la tarea
   * @throws Error
   */
  async create(data: unknown): Promise<unknown> {
    void data
    throw new Error('Método no implementado en ReadTaskRepository')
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
   * Método no implementado para actualizar tareas en este repositorio
   * @param id - ID de la tarea
   * @param data - Datos a actualizar
   * @throws Error
   */
  async update(id: number, data: unknown): Promise<unknown> {
    void id
    void data
    throw new Error('Método no implementado en ReadTaskRepository')
  }

  /**
   * Método no implementado para eliminar tareas en este repositorio
   * @param id - ID de la tarea
   * @throws Error
   */
  async delete(id: number): Promise<boolean> {
    void id
    throw new Error('Método no implementado en ReadTaskRepository')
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
