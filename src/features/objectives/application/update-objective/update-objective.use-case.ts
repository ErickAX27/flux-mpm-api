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

    if (objective.deleteAt) {
      throw new Error('No se puede actualizar un objetivo eliminado')
    }

    // Validar fechas si se proporcionan
    if (objectiveData.startDate && objectiveData.endDate) {
      if (objectiveData.startDate > objectiveData.endDate) {
        throw new Error('La fecha de inicio debe ser anterior a la fecha de fin')
      }
    } else if (objectiveData.startDate) {
      if (objective.endDate && objectiveData.startDate > objective.endDate) {
        throw new Error('La fecha de inicio debe ser anterior a la fecha de fin')
      }
    } else if (objectiveData.endDate) {
      if (objective.startDate > objectiveData.endDate) {
        throw new Error('La fecha de inicio debe ser anterior a la fecha de fin')
      }
    }

    // Validar que la actividad sea válida si se proporciona
    if (objectiveData.activity) {
      const validActivities = ['Backend', 'Frontend', 'FullStack', 'Mockup', 'DevOps']
      if (!validActivities.includes(objectiveData.activity)) {
        throw new Error('La actividad no es válida')
      }
    }

    return await this.updateObjectiveRepository.update(id, objectiveData)
  }
}
