import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import TaskModel from '#models/task'
import Objective from '#models/objective'

/**
 * Repositorio para la eliminación de tareas
 */
export class DeleteTaskRepository implements TaskRepositoryPort {
  /**
   * Método no implementado para crear tareas en este repositorio
   * @param data - Datos de la tarea
   * @throws Error
   */
  async create(data: unknown): Promise<unknown> {
    void data
    throw new Error('Método no implementado en DeleteTaskRepository')
  }

  /**
   * Método no implementado para listar tareas en este repositorio
   * @param objectiveId - ID del objetivo
   * @throws Error
   */
  async findAll(objectiveId?: number): Promise<unknown[]> {
    void objectiveId
    throw new Error('Método no implementado en DeleteTaskRepository')
  }

  /**
   * Método no implementado para buscar tarea por ID en este repositorio
   * @param id - ID de la tarea
   * @throws Error
   */
  async findById(id: number): Promise<unknown> {
    void id
    throw new Error('Método no implementado en DeleteTaskRepository')
  }

  /**
   * Método no implementado para actualizar tareas en este repositorio
   * @param id - ID de la tarea
   * @param data - Datos a actualizar
   * @throws Error
   */
  async update(id: number, data: unknown): Promise<unknown> {
    void id
    void data
    throw new Error('Método no implementado en DeleteTaskRepository')
  }

  /**
   * Elimina una tarea por su ID
   * @param id - ID de la tarea
   * @returns {Promise<boolean>} true si se eliminó, false si no existe
   */
  async delete(id: number): Promise<boolean> {
    const task = await TaskModel.find(id)
    if (!task) return false
    await task.delete()
    return true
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
    throw new Error('Método no implementado en DeleteTaskRepository')
  }
}
