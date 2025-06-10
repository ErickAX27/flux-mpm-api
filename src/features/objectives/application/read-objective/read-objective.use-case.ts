import { ReadObjectivePort } from '../../domain/ports/objective.ports.js'
import { Objective } from '../../domain/interfaces/objective.interface.js'

/**
 * Caso de uso para leer objetivos
 */
export class ReadObjectiveUseCase {
  /**
   * Constructor del caso de uso
   * @param readObjectivePort - Repositorio para leer objetivos
   */
  constructor(private readonly readObjectivePort: ReadObjectivePort) {}

  /**
   * Obtiene todos los objetivos
   * @returns Promise<Objective[]> - Lista de objetivos
   */
  async findAll(): Promise<Objective[]> {
    return await this.readObjectivePort.findAll()
  }

  /**
   * Obtiene un objetivo por su ID
   * @param id - ID del objetivo a buscar
   * @returns Promise<Objective> - Objetivo encontrado
   * @throws Error si el objetivo no existe
   */
  async findById(id: number): Promise<Objective> {
    const objective = await this.readObjectivePort.findById(id)
    if (!objective) {
      throw new Error('El objetivo no existe')
    }
    return objective
  }

  /**
   * Obtiene todos los objetivos de un proyecto
   * @param projectId - ID del proyecto
   * @returns Promise<Objective[]> - Lista de objetivos del proyecto
   */
  async findByProjectId(projectId: number): Promise<Objective[]> {
    return await this.readObjectivePort.findByProjectId(projectId)
  }
}
