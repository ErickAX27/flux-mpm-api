import { TaskRepositoryPort } from '../domain/ports/task.repository.port.js'

/**
 * Caso de uso para obtener los minutos reales (actualMinutes) de una tarea por su ID.
 */
export class GetActualMinutesUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de tareas.
   * @param taskRepository Repositorio de tareas que implementa TaskRepositoryPort
   */
  constructor(private readonly taskRepository: TaskRepositoryPort) {}

  /**
   * Obtiene el valor de actualMinutes de una tarea por su ID.
   * @param id ID de la tarea
   * @returns Un objeto con el campo actualMinutes o null si no se encuentra la tarea
   */
  async execute(id: number): Promise<{ actualMinutes: number | null } | null> {
    const task = await this.taskRepository.findById(id)
    if (!task) return null
    // Se asume que task tiene la propiedad actualMinutes
    // @ts-expect-error: estructura dinámica
    return { actualMinutes: task.actualMinutes ?? null }
  }
}
