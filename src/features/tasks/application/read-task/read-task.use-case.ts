import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'

/**
 * Caso de uso para la lectura de tareas
 */
export class ReadTaskUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de tareas
   * @param taskRepository - Repositorio de tareas
   */
  constructor(private readonly taskRepository: TaskRepositoryPort) {}

  /**
   * Lista tareas, con filtro opcional por objectiveId
   * @param objectiveId - ID del objetivo (opcional)
   * @returns {Promise<unknown[]>} Lista de tareas
   */
  async list(objectiveId?: number): Promise<unknown[]> {
    return this.taskRepository.findAll(objectiveId)
  }

  /**
   * Obtiene el detalle de una tarea por ID
   * @param id - ID de la tarea
   * @returns {Promise<unknown | null>} Tarea encontrada o null
   */
  async detail(id: number): Promise<unknown | null> {
    return this.taskRepository.findById(id)
  }
}
