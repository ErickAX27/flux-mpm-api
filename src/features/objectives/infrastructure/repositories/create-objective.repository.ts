import { CreateObjectivePort } from '../../domain/ports/objective.ports.js'
import { CreateObjectiveDto, Objective } from '../../domain/interfaces/objective.interface.js'
import ObjectiveModel from '#models/objective'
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

    // Crear el código concatenando el código del proyecto
    const code = project.code

    // Crear el objetivo con los campos requeridos
    const objective = await ObjectiveModel.create({
      projectId: objectiveData.projectId,
      objective: objectiveData.objective,
      code,
      name: objectiveData.name
    })

    return objective
  }
}
