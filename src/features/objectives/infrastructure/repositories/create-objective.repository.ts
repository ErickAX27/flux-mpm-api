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

    // Buscar todos los objetivos existentes para este proyecto
    const objectives = await ObjectiveModel.query()
      .where('project_id', Number(objectiveData.projectId))
      .orderBy('code', 'desc')

    // Determinar el siguiente número de objetivo
    let nextNumber = 1
    if (objectives.length > 0) {
      // Buscar el mayor número OBJXX en el código
      const lastObj = objectives[0]
      const match = lastObj.code.match(/OBJ(\d+)$/)
      if (match) {
        nextNumber = Number.parseInt(match[1], 10) + 1
      }
    }
    const objSuffix = `OBJ${nextNumber.toString().padStart(2, '0')}`

    // Crear el código concatenando el código del proyecto y el sufijo OBJXX
    const code = `${project.code}${objSuffix}`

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
