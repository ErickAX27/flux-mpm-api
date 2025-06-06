import { ReadCategoryPort } from '../../domain/ports/category.ports.js'
import { Category } from '../../domain/interfaces/category.interface.js'
import CategoryModel from '#models/category'

/**
 * Implementación del repositorio para la lectura de categorías
 */
export class CategoryRepository implements ReadCategoryPort {
  /**
   * Obtiene todas las categorías
   * @returns Promise<Category[]> - Lista de categorías
   */
  async findAll(): Promise<Category[]> {
    return await CategoryModel.all()
  }

  /**
   * Obtiene una categoría por su ID
   * @param id - ID de la categoría a buscar
   * @returns Promise<Category | null> - Categoría encontrada o null
   */
  async findById(id: number): Promise<Category | null> {
    return await CategoryModel.find(id)
  }
}
