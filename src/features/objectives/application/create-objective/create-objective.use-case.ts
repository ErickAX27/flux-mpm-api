import { CreateObjectivePort } from '../../domain/ports/objective.ports.js'
import { CreateObjectiveDto, Objective } from '../../domain/interfaces/objective.interface.js'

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
    return await this.objectiveRepository.create(objectiveData)
  }
}
