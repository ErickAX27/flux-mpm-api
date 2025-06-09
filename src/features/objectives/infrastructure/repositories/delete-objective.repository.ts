import { DeleteObjectivePort } from '../../domain/ports/objective.ports.js'
import ObjectiveModel from '#models/objective'
import { DateTime } from 'luxon'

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
    const objective = await ObjectiveModel.findOrFail(id)
    objective.deleteAt = DateTime.now()
    await objective.save()
  }
}
