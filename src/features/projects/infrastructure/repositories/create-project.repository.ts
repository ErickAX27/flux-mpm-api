import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import ProjectModel from '#models/project'

/**
 * Repositorio para operaciones de creación de proyectos
 * Implementa el patrón de diseño Repository para manejar la persistencia de proyectos
 */
export class ProjectRepository implements ProjectRepositoryPort {
  /**
   * Crea un nuevo proyecto
   * @param {Project} project - Datos del proyecto a crear
   * @returns {Promise<Project>} Proyecto creado
   * @throws {Error} Si ya existe un proyecto con el mismo nombre
   */
  async create(project: Project): Promise<Project> {
    const existingProject = await this.findByName(project.name)
    if (existingProject) {
      throw new Error('Ya existe un proyecto con este nombre')
    }
    return await ProjectModel.create(project)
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
  async delete(): Promise<void> {
    throw new Error('Método no implementado en este repositorio')
  }
}
