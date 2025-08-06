import { BranchRepositoryPort } from '../../domain/ports/branch.port.js'
import {
  Branch,
  BranchFilters,
  CreateBranchRequest,
  UpdateBranchRequest
} from '../../domain/interfaces/branch.interface.js'
import BranchModel from '#models/branch'

/**
 * Implementación del repositorio de ramas
 * Maneja las operaciones de base de datos para ramas
 */
export class BranchRepository implements BranchRepositoryPort {
  /**
   * Crea una nueva rama
   * @param {CreateBranchRequest} branch - Datos de la rama a crear
   * @returns {Promise<Branch>} Rama creada
   */
  async create(branch: CreateBranchRequest): Promise<Branch> {
    const createdBranch = await BranchModel.create(branch)
    return this.mapToInterface(createdBranch)
  }

  /**
   * Obtiene todas las ramas con filtros opcionales
   * @param {BranchFilters} filters - Filtros opcionales
   * @returns {Promise<Branch[]>} Lista de ramas
   */
  async findAll(filters?: BranchFilters): Promise<Branch[]> {
    const query = BranchModel.query()

    if (filters?.repositoryId) {
      query.where('repositoryId', filters.repositoryId)
    }

    if (filters?.taskId) {
      query.where('taskId', filters.taskId)
    }

    const branches = await query.preload('repository').preload('task').exec()

    return branches.map((branch) => this.mapToInterface(branch))
  }

  /**
   * Obtiene una rama por su ID
   * @param {number} id - ID de la rama
   * @returns {Promise<Branch | null>} Rama encontrada o null
   */
  async findById(id: number): Promise<Branch | null> {
    const branch = await BranchModel.find(id)
    if (!branch) return null

    await branch.load('repository')
    await branch.load('task')
    return this.mapToInterface(branch)
  }

  /**
   * Actualiza una rama
   * @param {number} id - ID de la rama a actualizar
   * @param {UpdateBranchRequest} branch - Datos a actualizar
   * @returns {Promise<Branch>} Rama actualizada
   */
  async update(id: number, branch: UpdateBranchRequest): Promise<Branch> {
    const existingBranch = await BranchModel.findOrFail(id)
    existingBranch.merge(branch)
    await existingBranch.save()

    await existingBranch.load('repository')
    await existingBranch.load('task')
    return this.mapToInterface(existingBranch)
  }

  /**
   * Elimina una rama (soft delete)
   * @param {number} id - ID de la rama a eliminar
   * @returns {Promise<void>}
   */
  async delete(id: number): Promise<void> {
    const branch = await BranchModel.findOrFail(id)
    await branch.delete()
  }

  /**
   * Obtiene una rama por su nombre en un repositorio específico
   * @param {string} name - Nombre de la rama
   * @param {number} repositoryId - ID del repositorio
   * @returns {Promise<Branch | null>} Rama encontrada o null
   */
  async findByName(name: string, repositoryId: number): Promise<Branch | null> {
    const branch = await BranchModel.query()
      .where('name', name)
      .where('repositoryId', repositoryId)
      .first()

    if (!branch) return null

    await branch.load('repository')
    await branch.load('task')
    return this.mapToInterface(branch)
  }

  /**
   * Obtiene todas las ramas de un repositorio
   * @param {number} repositoryId - ID del repositorio
   * @returns {Promise<Branch[]>} Lista de ramas
   */
  async findByRepositoryId(repositoryId: number): Promise<Branch[]> {
    const branches = await BranchModel.query()
      .where('repositoryId', repositoryId)
      .preload('repository')
      .preload('task')
      .exec()

    return branches.map((branch) => this.mapToInterface(branch))
  }

  /**
   * Obtiene todas las ramas de una tarea
   * @param {number} taskId - ID de la tarea
   * @returns {Promise<Branch[]>} Lista de ramas
   */
  async findByTaskId(taskId: number): Promise<Branch[]> {
    const branches = await BranchModel.query()
      .where('taskId', taskId)
      .preload('repository')
      .preload('task')
      .exec()

    return branches.map((branch) => this.mapToInterface(branch))
  }

  /**
   * Obtiene la rama por defecto de un repositorio
   * @param {number} repositoryId - ID del repositorio
   * @returns {Promise<Branch | null>} Rama por defecto o null
   */
  async findDefaultBranch(repositoryId: number): Promise<Branch | null> {
    const branch = await BranchModel.query()
      .where('repositoryId', repositoryId)
      .where('isDefault', true)
      .first()

    if (!branch) return null

    await branch.load('repository')
    await branch.load('task')
    return this.mapToInterface(branch)
  }

  /**
   * Mapea el modelo de Lucid a la interfaz de dominio
   * @param model - Modelo de Lucid
   * @returns Interfaz de dominio
   * @private
   */
  private mapToInterface(model: BranchModel): Branch {
    return {
      id: model.id,
      name: model.name,
      isDefault: model.isDefault,
      isProtected: model.isProtected,
      repositoryId: model.repositoryId,
      taskId: model.taskId,
      gitlabId: model.gitlabId,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
      deletedAt: model.deletedAt,
      repository: model.repository
        ? {
            id: model.repository.id,
            name: model.repository.name,
            gitlabId: model.repository.gitlabId
          }
        : undefined,
      task: model.task
        ? {
            id: model.task.id,
            taskCode: model.task.taskCode || '',
            taskTitle: model.task.taskTitle || ''
          }
        : undefined
    }
  }
}
