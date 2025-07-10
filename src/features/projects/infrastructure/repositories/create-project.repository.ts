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
    // Buscar si existe un proyecto activo con el mismo nombre y workspace
    const existingProject = await this.findByNameAndWorkspace(
      project.name,
      String(project.workspaceId)
    )
    if (existingProject) {
      throw new Error('Ya existe un proyecto con este nombre en este workspace')
    }
    const token = await cuid()
    const category = await Category.find(Number(project.categoryId))
    // Verificar si la categoría existe
    if (!category) {
      throw new Error('Categoría no encontrada')
    }
    const person = await Person.find(Number(project.personId))
    // Verificar si la persona existe
    if (!person) {
      throw new Error('Persona no encontrado')
    }

    // Contar cuántos proyectos (incluyendo eliminados) existen con ese nombre y workspace
    const nameCount = await this.countProjectsByNameAndWorkspace(
      project.name,
      String(project.workspaceId)
    )

    // Generar el código del proyecto
    const currentYear = new Date().getFullYear().toString().slice(-2)
    const nameCode = this.generateNameCode(project.name)
    // El número es nameCount + 1 (el nuevo)
    const number = nameCount + 1
    project.code = `${currentYear}${nameCode}${number}${category!.code}`
    project.uuid = token
    return await ProjectModel.create(project)
  }

  /**
   * Genera un código único para el proyecto basado en su nombre, excluyendo palabras separadoras
   * @param {string} projectName - Nombre del proyecto para generar el código
   * @returns {string} Código generado para el proyecto
   */
  private generateNameCode(projectName: string): string {
    // Palabras a excluir
    const excludeWords = ['para', 'de', 'por', 'en', 'con', 'y', 'a', 'el', 'la', 'los', 'las']
    // Dividir el nombre en palabras, filtrar vacías y palabras separadoras
    const words = projectName
      .split(' ')
      .filter((word) => word.length > 0 && !excludeWords.includes(word.toLowerCase()))
    let code = ''
    for (const word of words) {
      code += word[0].toUpperCase()
      if (code.length >= 10) break
    }
    return code
  }

  /**
   * Busca un proyecto activo por nombre y workspace
   * @param {string} name - Nombre del proyecto
   * @param {string} workspaceId - ID del workspace
   * @returns {Promise<Project | null>} Proyecto encontrado o null si no existe o está eliminado
   */
  async findByNameAndWorkspace(name: string, workspaceId: string): Promise<Project | null> {
    return await ProjectModel.query()
      .where('name', name)
      .where('workspace_id', workspaceId)
      .whereNull('deleted_at')
      .first()
  }

  /**
   * Cuenta todos los proyectos (incluyendo eliminados) con el mismo nombre y workspace
   * @param {string} name - Nombre del proyecto
   * @param {string} workspaceId - ID del workspace
   * @returns {Promise<number>} Número de proyectos encontrados
   */
  async countProjectsByNameAndWorkspace(name: string, workspaceId: string): Promise<number> {
    return await ProjectModel.query()
      .where('name', name)
      .where('workspace_id', workspaceId)
      // @ts-ignore
      .withTrashed() //tengo que usar el decorador de ignorar el error de typescript porque no reconoce el método withTrashed pero si funciona es un error de la libreria
      .count('* as total')
      .then(
        (result: { $extras: { total: number | string } }[]) => Number(result[0].$extras.total) || 0
      )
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
