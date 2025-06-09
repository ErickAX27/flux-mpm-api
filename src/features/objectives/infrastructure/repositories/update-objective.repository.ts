import { UpdateObjectivePort } from '../../domain/ports/objective.ports.js'
import { UpdateObjectiveDto, Objective } from '../../domain/interfaces/objective.interface.js'
import ObjectiveModel from '#models/objective'
import CategoryModel from '#models/category'
import ProjectModel from '#models/project'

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
    const objective = await ObjectiveModel.query()
      .where('id', id)
      .whereNull('delete_at')
      .firstOrFail()

    // Si se actualiza el proyecto, actualizar el código
    if (objectiveData.projectId) {
      const project = await ProjectModel.findOrFail(objectiveData.projectId)
      const categoryCodes = await Promise.all(
        objective.systems.split(', ').map(async (system) => {
          const category = await CategoryModel.query()
            .where('categoryName', system)
            .whereNull('deleted_at')
            .first()
          return category?.code
        })
      )
      objectiveData.code = `${project.code}-${categoryCodes.filter(Boolean).join('')}`
    }

    // Si se actualiza la categoría principal o los sistemas, actualizar el código y los sistemas
    if (objectiveData.categoryId || objectiveData.systems) {
      const project = await ProjectModel.findOrFail(objective.projectId)
      const mainCategory = objectiveData.categoryId
        ? await CategoryModel.findOrFail(objectiveData.categoryId)
        : await CategoryModel.findOrFail(objective.categoryId)

      const systems = objectiveData.systems || objective.systems
      const categoryCodes = await Promise.all([
        mainCategory.code,
        ...systems.split(', ').map(async (system) => {
          const category = await CategoryModel.query()
            .where('categoryName', system)
            .whereNull('deleted_at')
            .first()
          return category?.code
        })
      ])

      objectiveData.code = `${project.code}-${categoryCodes.filter(Boolean).join('')}`
    }

    objective.merge(objectiveData)
    await objective.save()
    return objective
  }
}
