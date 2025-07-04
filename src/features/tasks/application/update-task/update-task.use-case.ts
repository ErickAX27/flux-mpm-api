import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'

/**
 * Caso de uso para la actualización de tareas
 */
export class UpdateTaskUseCase {
  /**
   * Inicializa el caso de uso con los repositorios necesarios
   * @param taskRepository - Repositorio de tareas
   */
  constructor(private readonly taskRepository: TaskRepositoryPort) {}

  /**
   * Actualiza una tarea existente
   * @param id - ID de la tarea
   * @param payload - Datos a actualizar
   * @returns {Promise<unknown>} Tarea actualizada
   */
  async execute(id: number, payload: unknown): Promise<unknown> {
    // Solo permitir modificar los siguientes campos
    const allowedFields = ['taskTitle', 'description', 'endDate', 'status']
    const updateData: Record<string, unknown> = {}
    for (const field of allowedFields) {
      // @ts-expect-error: Se asume estructura de payload
      if (payload[field] !== undefined) {
        // @ts-expect-error: Se asume estructura de payload
        updateData[field] = payload[field]
      }
    }
    // No modificar categorías ni taskCode
    return this.taskRepository.update(id, updateData)
  }
}
