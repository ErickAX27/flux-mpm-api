import { CreateObjectivePort } from '../../domain/ports/objective.ports.js'
import { CreateObjectiveDto, Objective } from '../../domain/interfaces/objective.interface.js'
import ObjectiveModel from '#models/objective'
import CategoryModel from '#models/category'
import ProjectModel from '#models/project'

/**
 * Repositorio para la creación de objetivos
 */
export class ObjectiveRepository implements CreateObjectivePort {
  /**
   * Crea un nuevo objetivo
   * @param objectiveData - Datos del objetivo a crear
   * @returns Promise<Objective> - Objetivo creado
   */
  async create(objectiveData: CreateObjectiveDto): Promise<Objective> {
    // Buscar el proyecto para obtener su código
    const project = await ProjectModel.findOrFail(objectiveData.projectId)

    // Buscar la categoría principal
    const mainCategory = await CategoryModel.findOrFail(objectiveData.categoryId)

    // Buscar las categorías adicionales
    const additionalCategories = await CategoryModel.query()
      .whereIn('id', objectiveData.systemsIds)
      .whereNull('deleted_at')

    // Crear el string de sistemas con los nombres de las categorías
    const systems = additionalCategories.map((cat) => cat.categoryName).join(', ')

    // Crear el código concatenando el código del proyecto y los códigos de las categorías
    // Primero el código del proyecto, luego la categoría principal y finalmente las adicionales
    const categoryCodes = [mainCategory.code, ...additionalCategories.map((cat) => cat.code)]
    const code = `${project.code}${categoryCodes.join('')}`

    // Crear el objetivo sin el campo systemsIds
    const objective = await ObjectiveModel.create({
      projectId: objectiveData.projectId,
      developerId: objectiveData.developerId,
      categoryId: objectiveData.categoryId,
      objective: objectiveData.objective,
      activity: objectiveData.activity,
      startDate: objectiveData.startDate,
      endDate: objectiveData.endDate,
      code,
      systems
    })

    return objective
  }
}
