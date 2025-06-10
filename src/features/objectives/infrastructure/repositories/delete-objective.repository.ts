import { DeleteObjectivePort } from '../../domain/ports/objective.ports.js'
import ObjectiveModel from '#models/objective'

/**
 * Repositorio para la eliminación de objetivos
 */
export class ObjectiveRepository implements DeleteObjectivePort {
  /**
   * Elimina un objetivo (soft delete)
   * @param id - ID del objetivo a eliminar
   * @returns Promise<void>
   */
  async delete(id: number): Promise<void> {
    const objective = await ObjectiveModel.find(id)
    if (!objective) {
      throw new Error('Objetivo no encontrado')
    }
    await objective.delete()
  }
}
