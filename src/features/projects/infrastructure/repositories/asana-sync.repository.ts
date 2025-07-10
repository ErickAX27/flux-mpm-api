import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import ProjectModel from '#models/project'

/**
 * Repositorio para operaciones de sincronización de proyectos con Asana
 * Implementa el patrón de diseño Repository para manejar la persistencia de proyectos
 */
export class ProjectRepository implements ProjectRepositoryPort {
  /**
   * Obtiene un proyecto activo por su ID
   * @param {number} id - ID del proyecto a buscar
   * @returns {Promise<Project | null>} Proyecto encontrado o null si no existe o está eliminado
   */
  async findById(id: number): Promise<Project | null> {
    return await ProjectModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .preload('workspace')
      .first()
  }

  /**
   * Actualiza un proyecto existente
   * @param {number} id - ID del proyecto a actualizar
   * @param {Partial<Project>} project - Datos actualizados del proyecto
   * @returns {Promise<Project>} Proyecto actualizado
   * @throws {Error} Si el proyecto no existe o está eliminado
   */
  async update(id: number, project: Partial<Project>): Promise<Project> {
    const existingProject = await ProjectModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .firstOrFail()

    await existingProject.merge(project).save()

    // Retornar el proyecto actualizado con la relación workspace cargada
    return await ProjectModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .preload('workspace')
      .firstOrFail()
  }

  /**
   * Actualiza el estado de sincronización automática de un proyecto
   * @param {number} id - ID del proyecto a actualizar
   * @param {boolean} autoSync - Nuevo estado de sincronización automática
   * @returns {Promise<Project>} Proyecto actualizado
   * @throws {Error} Si el proyecto no existe o está eliminado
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
  async delete(): Promise<void> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async findByName(): Promise<Project | null> {
    throw new Error('Método no implementado en este repositorio')
  }
}
