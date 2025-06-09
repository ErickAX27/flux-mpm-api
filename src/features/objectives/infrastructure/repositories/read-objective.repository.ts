import { ReadObjectivePort } from '../../domain/ports/objective.ports.js'
import { Objective } from '../../domain/interfaces/objective.interface.js'
import ObjectiveModel from '#models/objective'

/**
 * Repositorio para la lectura de objetivos
 */
export class ObjectiveRepository implements ReadObjectivePort {
  /**
   * Obtiene todos los objetivos
   * @returns Promise<Objective[]> - Lista de objetivos
   */
  async findAll(): Promise<Objective[]> {
    return await ObjectiveModel.query()
      .whereNull('delete_at')
      .preload('project')
      .preload('developer')
      .preload('category')
  }

  /**
   * Obtiene un objetivo por su ID
   * @param id - ID del objetivo a buscar
   * @returns Promise<Objective | null> - Objetivo encontrado o null si no existe
   */
  async findById(id: number): Promise<Objective | null> {
    return await ObjectiveModel.query()
      .where('id', id)
      .whereNull('delete_at')
      .preload('project')
      .preload('developer')
      .preload('category')
      .first()
  }
}
