import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import ProjectModel from '#models/project'
import Category from '#models/category'
import { cuid } from '@adonisjs/core/helpers'
import Person from '#models/person'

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
    const token = await cuid()
    const category = await Category.find(project.categoryId)
    // Verificar si la categoría existe
    if (!category) {
      throw new Error('Categoría no encontrada')
    }
    const person = await Person.find(project.personId)
    // Verificar si la persona existe
    if (!person) {
      throw new Error('Persona no encontrado')
    }

    // Generar el código del proyecto
    const currentYear = new Date().getFullYear().toString().slice(-2)
    const nameCode = this.generateNameCode(project.name)
    project.code = `${currentYear}${nameCode}${category!.code}` // Puedes ajustar los números si necesitas
    project.uuid = token
    return await ProjectModel.create(project)
  }

  /**
   * Genera un código único para el proyecto basado en su nombre
   * @param {string} projectName - Nombre del proyecto para generar el código
   * @returns {string} Código generado para el proyecto
   */
  private generateNameCode(projectName: string): string {
    // Dividir el nombre en palabras y filtrar palabras vacías
    const words = projectName.split(' ').filter((word) => word.length > 0)
    let code = ''

    // Tomar la primera letra de cada palabra (en mayúscula)
    for (const word of words) {
      code += word[0].toUpperCase()
      // Limitar a 10 caracteres máximo
      if (code.length >= 10) break
    }

    return code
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
