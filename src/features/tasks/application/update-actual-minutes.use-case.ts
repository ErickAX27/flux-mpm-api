import { TaskRepositoryPort } from '../domain/ports/task.repository.port.js'

/**
 * Caso de uso para actualizar los minutos reales (actualMinutes) de una tarea por su ID.
 */
export class UpdateActualMinutesUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de tareas.
   * @param taskRepository Repositorio de tareas que implementa TaskRepositoryPort
   */
  constructor(private readonly taskRepository: TaskRepositoryPort) {}

  /**
   * Actualiza el valor de actualMinutes de una tarea por su ID.
   * @param id ID de la tarea
   * @param actualMinutes Nuevo valor de minutos reales
   * @returns Un objeto con el campo actualMinutes actualizado o null si no se encuentra la tarea
   */
  async execute(
    id: number,
    actualMinutes: number
  ): Promise<{ actualMinutes: number | null } | null> {
    // Actualiza solo el campo actualMinutes
    const updated = await this.taskRepository.update(id, { actualMinutes })
    // @ts-expect-error: estructura dinámica
    return updated ? { actualMinutes: updated.actualMinutes ?? null } : null
  }
}
