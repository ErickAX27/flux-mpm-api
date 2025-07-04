import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import TaskModel from '#models/task'
import Objective from '#models/objective'

/**
 * Repositorio para actualizar tareas
 */
export class UpdateTaskRepository implements TaskRepositoryPort {
  /**
   * Método no implementado para crear tareas en este repositorio
   * @param data - Datos de la tarea
   * @throws Error
   */
  async create(data: unknown): Promise<unknown> {
    void data
    throw new Error('Método no implementado en UpdateTaskRepository')
  }

  /**
   * Método no implementado para listar tareas en este repositorio
   * @param objectiveId - ID del objetivo
   * @throws Error
   */
  async findAll(objectiveId?: number): Promise<unknown[]> {
    void objectiveId
    throw new Error('Método no implementado en UpdateTaskRepository')
  }

  /**
   * Método no implementado para buscar tarea por ID en este repositorio
   * @param id - ID de la tarea
   * @throws Error
   */
  async findById(id: number): Promise<unknown> {
    void id
    throw new Error('Método no implementado en UpdateTaskRepository')
  }

  /**
   * Actualiza una tarea existente
   * @param id - ID de la tarea
   * @param data - Datos a actualizar
   * @returns {Promise<any>} Tarea actualizada
   */
  async update(id: number, data: unknown): Promise<unknown> {
    const task = await TaskModel.findOrFail(id)
    task.merge(data as Record<string, unknown>)
    await task.save()
    return task as unknown
  }

  /**
   * Método no implementado para eliminar tareas en este repositorio
   * @param id - ID de la tarea
   * @throws Error
   */
  async delete(id: number): Promise<boolean> {
    void id
    throw new Error('Método no implementado en UpdateTaskRepository')
  }

  /**
   * Obtiene el código del objetivo asociado a la tarea
   * @param objectiveId - ID del objetivo
   * @returns {Promise<string>} Código del objetivo
   */
  async getObjectiveCode(objectiveId: number): Promise<string> {
    if (!objectiveId) return ''
    const objective = await Objective.find(objectiveId)
    return objective?.code || ''
  }

  /**
   * Método no implementado para contar tareas por padre y objetivo
   * @param parentTaskId - ID de la tarea padre
   * @param objectiveId - ID del objetivo
   * @throws Error
   */
  async countByParentAndObjective(
    parentTaskId: number | null,
    objectiveId: number | null
  ): Promise<number> {
    void parentTaskId
    void objectiveId
    throw new Error('Método no implementado en UpdateTaskRepository')
  }
}
