import Objective from '#models/objective'
import Project from '#models/project'
import Task from '#models/task'

/**
 * Servicio para resolver las relaciones entre GIDs de Asana y IDs de la base de datos
 */
export class AsanaRelationshipResolverService {
  /**
   * Resuelve el objectiveId basado en el taskGid
   * @param taskGid GID de la tarea en Asana
   * @returns Promise<number | null> ID del objective o null si no se encuentra
   */
  async resolveObjectiveIdByTaskGid(taskGid: string): Promise<number | null> {
    try {
      const task = await Task.query().where('task_gid', taskGid).first()
      return task?.objectiveId || null
    } catch (error) {
      console.error('Error resolviendo objectiveId por taskGid:', error)
      return null
    }
  }

  /**
   * Resuelve el objectiveId basado en el projectGid
   * @param projectGid GID del proyecto en Asana
   * @returns Promise<number | null> ID del objective o null si no se encuentra
   */
  async resolveObjectiveIdByProjectGid(projectGid: string): Promise<number | null> {
    try {
      const objective = await Objective.query().where('objective_gid', projectGid).first()
      return objective?.id || null
    } catch (error) {
      console.error('Error resolviendo objectiveId por projectGid:', error)
      return null
    }
  }

  /**
   * Resuelve el projectId basado en el projectGid
   * @param projectGid GID del proyecto en Asana
   * @returns Promise<number | null> ID del project o null si no se encuentra
   */
  async resolveProjectIdByProjectGid(projectGid: string): Promise<number | null> {
    try {
      const project = await Project.query().where('project_gid', projectGid).first()
      return project?.id || null
    } catch (error) {
      console.error('Error resolviendo projectId por projectGid:', error)
      return null
    }
  }

  /**
   * Resuelve el projectId basado en el objectiveId
   * @param objectiveId ID del objective
   * @returns Promise<number | null> ID del project o null si no se encuentra
   */
  async resolveProjectIdByObjectiveId(objectiveId: number): Promise<number | null> {
    try {
      const objective = await Objective.find(objectiveId)
      return objective?.projectId || null
    } catch (error) {
      console.error('Error resolviendo projectId por objectiveId:', error)
      return null
    }
  }

  /**
   * Resuelve las relaciones completas para un evento de Asana
   * @param taskGid GID de la tarea
   * @param projectGid GID del proyecto
   * @param parentGid GID del padre (opcional)
   * @returns Promise<{objectiveId: number | null, projectId: number | null}>
   */
  async resolveRelationships(
    taskGid: string,
    projectGid: string,
    parentGid?: string | null
  ): Promise<{ objectiveId: number | null; projectId: number | null }> {
    let objectiveId: number | null = null
    let projectId: number | null = null

    // Intentar resolver objectiveId por taskGid primero
    objectiveId = await this.resolveObjectiveIdByTaskGid(taskGid)

    // Si no se encontró por taskGid, intentar por projectGid
    if (!objectiveId) {
      objectiveId = await this.resolveObjectiveIdByProjectGid(projectGid)
    }

    // Si no se encontró por projectGid, intentar por parentGid
    if (!objectiveId && parentGid) {
      objectiveId = await this.resolveObjectiveIdByProjectGid(parentGid)
    }

    // Resolver projectId
    if (objectiveId) {
      projectId = await this.resolveProjectIdByObjectiveId(objectiveId)
    } else {
      // Si no se pudo resolver por objectiveId, intentar directamente por projectGid
      projectId = await this.resolveProjectIdByProjectGid(projectGid)
    }

    return { objectiveId, projectId }
  }
}
