import { UpdateCategoryPort } from '../../domain/ports/category.ports.js'
import { Category } from '../../domain/interfaces/category.interface.js'
import CategoryModel from '#models/category'

/**
 * Implementación del repositorio para la actualización de categorías
 */
export class CategoryRepository implements UpdateCategoryPort {
  /**
   * Actualiza una categoría existente
   * @param id - ID de la categoría a actualizar
   * @param categoryData - Datos actualizados de la categoría
   * @returns Promise<Category> - Categoría actualizada
   */
  async update(id: number, categoryData: Partial<Category>): Promise<Category> {
    const category = await CategoryModel.findOrFail(id)
    category.merge(categoryData)
    await category.save()
    return category
  }
}
