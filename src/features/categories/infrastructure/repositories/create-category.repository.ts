import { CreateCategoryPort } from '../../domain/ports/category.ports.js'
import { Category } from '../../domain/interfaces/category.interface.js'
import CategoryModel from '#models/category'

/**
 * Implementación del repositorio para la creación de categorías
 */
export class CategoryRepository implements CreateCategoryPort {
  /**
   * Crea una nueva categoría en la base de datos
   * @param category - Datos de la categoría a crear
   * @returns Promise<Category> - Categoría creada
   */
  async create(category: Category): Promise<Category> {
    const newCategory = await CategoryModel.create(category)
    return newCategory
  }
}
