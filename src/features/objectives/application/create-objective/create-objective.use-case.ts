import { CreateObjectivePort } from '../../domain/ports/objective.ports.js'
import { CreateObjectiveDto, Objective } from '../../domain/interfaces/objective.interface.js'
import { DateTime } from 'luxon'

/**
 * Caso de uso para crear un nuevo objetivo
 */
export class CreateObjectiveUseCase {
  /**
   * Constructor del caso de uso
   * @param objectiveRepository - Repositorio para crear objetivos
   */
  constructor(private readonly objectiveRepository: CreateObjectivePort) {}

  /**
   * Ejecuta la creación de un objetivo
   * @param objectiveData - Datos del objetivo a crear
   * @returns Promise<Objective> - Objetivo creado
   */
  async execute(objectiveData: CreateObjectiveDto): Promise<Objective> {
    // Validar que la fecha de inicio sea anterior a la fecha de fin
    if (objectiveData.endDate && objectiveData.startDate > objectiveData.endDate) {
      throw new Error('La fecha de inicio debe ser anterior a la fecha de fin')
    }

    // Validar que la fecha de inicio no sea en el pasado
    if (objectiveData.startDate < DateTime.now()) {
      throw new Error('La fecha de inicio no puede ser en el pasado')
    }

    // Validar que la fecha de fin no sea en el pasado
    if (objectiveData.endDate && objectiveData.endDate < DateTime.now()) {
      throw new Error('La fecha de fin no puede ser en el pasado')
    }

    // Validar que la actividad sea válida
    const validActivities = ['Backend', 'Frontend', 'FullStack', 'Mockup', 'DevOps']
    if (!validActivities.includes(objectiveData.activity)) {
      throw new Error('La actividad no es válida')
    }

    return await this.objectiveRepository.create(objectiveData)
  }
}
