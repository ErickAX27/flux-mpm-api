import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import ProjectModel from '#models/project'

/**
 * Repositorio para operaciones de actualización de proyectos
 * Implementa el patrón de diseño Repository para manejar la persistencia de proyectos
 */
export class ProjectRepository implements ProjectRepositoryPort {
  /**
   * Actualiza un proyecto existente
   * @param {number} id - ID del proyecto a actualizar
   * @param {Partial<Project>} project - Datos actualizados del proyecto
   * @returns {Promise<Project>} Proyecto actualizado
   * @throws {Error} Si el proyecto no existe o está eliminado
   * @throws {Error} Si ya existe otro proyecto con el mismo nombre
   */
  async update(id: number, project: Partial<Project>): Promise<Project> {
    const existingProject = await ProjectModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .firstOrFail()

    if (project.name) {
      const projectWithSameName = await this.findByName(project.name)
      if (projectWithSameName && projectWithSameName.id !== id) {
        throw new Error('Ya existe un proyecto con este nombre')
      }
    }

    return await existingProject.merge(project).save()
  }

  /**
   * Actualiza el estado de autoSync de un proyecto
   * @param {number} id - ID del proyecto a actualizar
   * @param {boolean} autoSync - Nuevo valor de autoSync
   * @returns {Promise<Project>} Proyecto actualizado
   * @throws {Error} Si el proyecto no existe o está eliminado
   */
  async updateAutoSync(id: number, autoSync: boolean): Promise<Project> {
    const existingProject = await ProjectModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .firstOrFail()
    return await existingProject.merge({ autoSync }).save()
  }

  /**
   * Busca un proyecto por nombre
   * @param {string} name - Nombre del proyecto a buscar
   * @returns {Promise<Project | null>} Proyecto encontrado o null si no existe o está eliminado
   */
  async findByName(name: string): Promise<Project | null> {
    return await ProjectModel.query().where('name', name).whereNull('deleted_at').first()
  }

  /**
   * Obtiene un proyecto activo por su ID
   * @param {number} id - ID del proyecto a buscar
   * @returns {Promise<Project | null>} Proyecto encontrado o null si no existe o está eliminado
   */
  async findById(id: number): Promise<Project | null> {
    return await ProjectModel.query().where('id', id).whereNull('deleted_at').first()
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
}
