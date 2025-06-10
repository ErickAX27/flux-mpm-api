import { UpdateObjectivePort, ReadObjectivePort } from '../../domain/ports/objective.ports.js'
import { UpdateObjectiveDto, Objective } from '../../domain/interfaces/objective.interface.js'

/**
 * Caso de uso para actualizar objetivos
 */
export class UpdateObjectiveUseCase {
  /**
   * Constructor del caso de uso
   * @param updateObjectiveRepository - Repositorio para actualizar objetivos
   * @param readObjectiveRepository - Repositorio para leer objetivos
   */
  constructor(
    private readonly updateObjectiveRepository: UpdateObjectivePort,
    private readonly readObjectiveRepository: ReadObjectivePort
  ) {}

  /**
   * Ejecuta la actualización de un objetivo
   * @param id - ID del objetivo a actualizar
   * @param objectiveData - Datos actualizados del objetivo
   * @returns Promise<Objective> - Objetivo actualizado
   */
  async execute(id: number, objectiveData: UpdateObjectiveDto): Promise<Objective> {
    const objective = await this.readObjectiveRepository.findById(id)

    if (!objective) {
      throw new Error('El objetivo no existe')
    }

    if (objective.deletedAt) {
      throw new Error('No se puede actualizar un objetivo eliminado')
    }
    return await this.updateObjectiveRepository.update(id, objectiveData)
  }
}
