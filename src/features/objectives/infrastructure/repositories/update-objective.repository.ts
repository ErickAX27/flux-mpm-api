import { UpdateObjectivePort } from '../../domain/ports/objective.ports.js'
import { UpdateObjectiveDto, Objective } from '../../domain/interfaces/objective.interface.js'
import ObjectiveModel from '#models/objective'

/**
 * Repositorio para la actualización de objetivos
 */
export class ObjectiveRepository implements UpdateObjectivePort {
  /**
   * Actualiza un objetivo existente
   * @param id - ID del objetivo a actualizar
   * @param objectiveData - Datos actualizados del objetivo
   * @returns Promise<Objective> - Objetivo actualizado
   */
  async update(id: number, objectiveData: UpdateObjectiveDto): Promise<Objective> {
    const objective = await ObjectiveModel.find(id)
    if (!objective) {
      throw new Error('Objetivo no encontrado')
    }

    objective.merge(objectiveData)
    await objective.save()
    return objective
  }
}
