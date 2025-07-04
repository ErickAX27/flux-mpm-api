import { TaskCategoryRepositoryPort } from '../../domain/ports/task-category.repository.port.js'
import TaskCategory from '#models/task_category'

/**
 * Repositorio para la relación entre tareas y categorías
 */
export class TaskCategoryRepository implements TaskCategoryRepositoryPort {
  /**
   * Crea múltiples relaciones entre una tarea y varias categorías
   * @param taskId - ID de la tarea
   * @param categoryIds - Arreglo de IDs de categorías
   * @returns {Promise<void>}
   */
  async createMany(taskId: number, categoryIds: number[]): Promise<void> {
    const records = categoryIds.map((categoryId) => ({ taskId, categoryId }))
    await TaskCategory.createMany(records)
  }
  /**
   * Elimina todas las relaciones de una tarea con categorías
   * @param taskId - ID de la tarea
   * @returns {Promise<void>}
   */
  async deleteByTaskId(taskId: number): Promise<void> {
    await TaskCategory.query().where('task_id', taskId).delete()
  }
}
