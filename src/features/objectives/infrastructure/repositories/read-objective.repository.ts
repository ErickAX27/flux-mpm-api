import { ReadObjectivePort } from '../../domain/ports/objective.ports.js'
import { Objective } from '../../domain/interfaces/objective.interface.js'
import ObjectiveModel from '#models/objective'

/**
 * Repositorio para la lectura de objetivos
 */
export class ReadObjectiveRepository implements ReadObjectivePort {
  /**
   * Obtiene todos los objetivos
   * @returns Promise<Objective[]> - Lista de objetivos
   */
  async findAll(): Promise<Objective[]> {
    return await ObjectiveModel.query().whereNull('deleted_at')
  }

  /**
   * Obtiene un objetivo por su ID
   * @param id - ID del objetivo a buscar
   * @returns Promise<Objective> - Objetivo encontrado
   */
  async findById(id: number): Promise<Objective> {
    const objective = await ObjectiveModel.find(id)

    if (!objective) {
      throw new Error('Objetivo no encontrado')
    }

    return objective
  }

  /**
   * Obtiene todos los objetivos de un proyecto
   * @param projectId - ID del proyecto
   * @returns Promise<Objective[]> - Lista de objetivos del proyecto
   */
  async findByProjectId(projectId: number): Promise<Objective[]> {
    return await ObjectiveModel.query().where('project_id', projectId).whereNull('deleted_at')
  }
}
