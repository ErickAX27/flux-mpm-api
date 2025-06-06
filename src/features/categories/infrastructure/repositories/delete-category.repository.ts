import { DeleteCategoryPort } from '../../domain/ports/category.ports.js'
import CategoryModel from '#models/category'
import { DateTime } from 'luxon'

/**
 * Implementación del repositorio para la eliminación de categorías
 */
export class CategoryRepository implements DeleteCategoryPort {
  /**
   * Elimina una categoría (soft delete)
   * @param id - ID de la categoría a eliminar
   * @returns Promise<void>
   */
  async delete(id: number): Promise<void> {
    const category = await CategoryModel.query().where('id', id).whereNull('deleted_at').first()
    if (!category) {
      throw new Error('Categoria no encontrada o ya eliminada')
    }
    category.deletedAt = DateTime.now()
    await category.save()
  }
}
