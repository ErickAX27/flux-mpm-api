import { CreateDeveloperPort } from '../../domain/ports/developer.ports.js'
import { Developer } from '../../domain/interfaces/developer.interface.js'
import DeveloperModel from '#models/developer'
import DevelopmentCategory from '#models/development_category'

/**
 * Implementación del repositorio para la creación de desarrolladores
 */
export class DeveloperRepository implements CreateDeveloperPort {
  /**
   * Crea un nuevo desarrollador en la base de datos
   * @param developer - Datos del desarrollador a crear
   * @returns Promise<Developer> - Desarrollador creado
   */
  async create(developer: Developer): Promise<Developer> {
    const existingDeveloper = await DeveloperModel.find(developer.personId)
    const developmentCategory = await DevelopmentCategory.find(developer.developmentCategoryId)
    if (!developmentCategory) {
      throw new Error('La categoría de desarrollo especificada no existe')
    }
    if (existingDeveloper) {
      throw new Error('Ya existe un desarrollador con el mismo personId')
    }
    const newDeveloper = await DeveloperModel.create(developer)
    return newDeveloper
  }
}
