import { ReadObjectivePort } from '../../domain/ports/objective.ports.js'
import { Objective } from '../../domain/interfaces/objective.interface.js'

/**
 * Caso de uso para leer objetivos
 */
export class ReadObjectiveUseCase {
  /**
   * Constructor del caso de uso
   * @param objectiveRepository - Repositorio para leer objetivos
   */
  constructor(private readonly objectiveRepository: ReadObjectivePort) {}

  /**
   * Obtiene todos los objetivos
   * @returns Promise<Objective[]> - Lista de objetivos
   */
  async findAll(): Promise<Objective[]> {
    return await this.objectiveRepository.findAll()
  }

  /**
   * Obtiene un objetivo por su ID
   * @param id - ID del objetivo a buscar
   * @returns Promise<Objective | null> - Objetivo encontrado o null si no existe
   */
  async findById(id: number): Promise<Objective | null> {
    return await this.objectiveRepository.findById(id)
  }
}
