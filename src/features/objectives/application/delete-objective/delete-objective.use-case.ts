import { DeleteObjectivePort } from '../../domain/ports/objective.ports.js'
import { ReadObjectivePort } from '../../domain/ports/objective.ports.js'

/**
 * Caso de uso para eliminar objetivos
 */
export class DeleteObjectiveUseCase {
  /**
   * Constructor del caso de uso
   * @param deleteObjectiveRepository - Repositorio para eliminar objetivos
   * @param readObjectiveRepository - Repositorio para leer objetivos
   */
  constructor(
    private readonly deleteObjectiveRepository: DeleteObjectivePort,
    private readonly readObjectiveRepository: ReadObjectivePort
  ) {}

  /**
   * Ejecuta la eliminación de un objetivo
   * @param id - ID del objetivo a eliminar
   * @returns Promise<void>
   */
  async execute(id: number): Promise<void> {
    const objective = await this.readObjectiveRepository.findById(id)

    if (!objective) {
      throw new Error('El objetivo no existe')
    }

    if (objective.deletedAt) {
      throw new Error('El objetivo ya ha sido eliminado')
    }

    await this.deleteObjectiveRepository.delete(id)
  }
}
