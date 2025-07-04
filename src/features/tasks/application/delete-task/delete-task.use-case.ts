import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import { TaskCategoryRepositoryPort } from '../../domain/ports/task-category.repository.port.js'

/**
 * Caso de uso para la eliminación de tareas
 */
export class DeleteTaskUseCase {
  /**
   * Inicializa el caso de uso con los repositorios necesarios
   * @param taskRepository - Repositorio de tareas
   * @param taskCategoryRepository - Repositorio de relación tarea-categoría
   */
  constructor(
    private readonly taskRepository: TaskRepositoryPort,
    private readonly taskCategoryRepository: TaskCategoryRepositoryPort
  ) {}

  /**
   * Elimina una tarea y sus relaciones con categorías
   * @param id - ID de la tarea
   * @returns {Promise<boolean>} true si se eliminó, false si no existe
   */
  async execute(id: number): Promise<boolean> {
    await this.taskCategoryRepository.deleteByTaskId(id)
    return this.taskRepository.delete(id)
  }
}
