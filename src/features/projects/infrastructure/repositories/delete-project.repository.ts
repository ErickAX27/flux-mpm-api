import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import ProjectModel from '#models/project'

/**
 * Repositorio para operaciones de eliminación de proyectos
 * Implementa el patrón de diseño Repository para manejar la persistencia de proyectos
 */
export class ProjectRepository implements ProjectRepositoryPort {
  /**
   * Realiza un soft delete de un proyecto
   * @param {number} id - ID del proyecto a eliminar
   * @throws {Error} Si el proyecto no existe o ya ha sido eliminado
   * @returns {Promise<void>}
   */
  async delete(id: number): Promise<void> {
    const project = await ProjectModel.find(id)
    if (!project) {
      throw new Error('Proyecto no encontrado o ya eliminado')
    }
    await project.delete()
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async create(): Promise<Project> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async findAll(): Promise<Project[]> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async findById(): Promise<Project | null> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async update(): Promise<Project> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async findByName(): Promise<Project | null> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Actualiza el estado de sincronización automática de un proyecto.
   * @param {number} id - ID del proyecto a actualizar.
   * @param {boolean} autoSync - Nuevo estado de sincronización automática.
   * @returns {Promise<Project>} El proyecto actualizado con el nuevo estado de autoSync.
   */
  async updateAutoSync(id: number, autoSync: boolean): Promise<Project> {
    const existingProject = await ProjectModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .firstOrFail()
    await existingProject.merge({ autoSync }).save()
    return await ProjectModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .preload('workspace')
      .firstOrFail()
  }
}
