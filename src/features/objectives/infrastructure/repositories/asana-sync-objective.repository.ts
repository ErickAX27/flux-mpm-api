import { Objective } from '../../domain/interfaces/objective.interface.js'
import { ReadObjectivePort, UpdateObjectivePort } from '../../domain/ports/objective.ports.js'
import ObjectiveModel from '#models/objective'

/**
 * Repositorio para operaciones de sincronización de objetivos con Asana
 * Implementa el patrón de diseño Repository para manejar la persistencia de objetivos
 */
export class AsanaSyncObjectiveRepository implements ReadObjectivePort, UpdateObjectivePort {
  /**
   * Obtiene todos los objetivos activos
   * @returns {Promise<Objective[]>} Lista de objetivos activos
   */
  async findAll(): Promise<Objective[]> {
    return await ObjectiveModel.query().whereNull('deleted_at')
  }

  /**
   * Obtiene un objetivo activo por su ID
   * @param {number} id - ID del objetivo a buscar
   * @returns {Promise<Objective | null>} Objetivo encontrado o null si no existe o está eliminado
   */
  async findById(id: number): Promise<Objective | null> {
    return await ObjectiveModel.query().where('id', id).whereNull('deleted_at').first()
  }

  /**
   * Obtiene todos los objetivos activos de un proyecto
   * @param {number} projectId - ID del proyecto
   * @returns {Promise<Objective[]>} Lista de objetivos del proyecto
   */
  async findByProjectId(projectId: number): Promise<Objective[]> {
    return await ObjectiveModel.query().where('project_id', projectId).whereNull('deleted_at')
  }

  /**
   * Actualiza un objetivo existente
   * @param {number} id - ID del objetivo a actualizar
   * @param {Partial<Objective>} objective - Datos actualizados del objetivo
   * @returns {Promise<Objective>} Objetivo actualizado
   * @throws {Error} Si el objetivo no existe o está eliminado
   */
  async update(id: number, objective: Partial<Objective>): Promise<Objective> {
    const existingObjective = await ObjectiveModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .firstOrFail()

    return await existingObjective.merge(objective).save()
  }

  /**
   * Actualiza el GID de un objetivo específico
   * @param {number} id - ID del objetivo a actualizar
   * @param {string} objectiveGid - GID del objetivo en Asana
   * @returns {Promise<Objective>} Objetivo actualizado
   */
  async updateObjectiveGid(id: number, objectiveGid: string): Promise<Objective> {
    return await this.update(id, { objectiveGid })
  }
}
