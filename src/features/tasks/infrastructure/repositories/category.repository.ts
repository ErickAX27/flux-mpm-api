import { CategoryRepositoryPort } from '../../domain/ports/category.repository.port.js'
import Category from '#models/category'

/**
 * Repositorio para operaciones con categorías
 */
export class CategoryRepository implements CategoryRepositoryPort {
  /**
   * Busca categorías por sus IDs
   * @param ids - Arreglo de IDs de categorías
   * @returns {Promise<unknown[]>} Categorías encontradas
   */
  async findByIds(ids: number[]): Promise<unknown[]> {
    return (await Category.query().whereIn('id', ids)) as unknown[]
  }
}
