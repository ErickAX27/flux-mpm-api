import { Category, CategoryFilters } from '../interfaces/category.interface.js'

/**
 * Puerto para la creación de categorías
 */
export interface CreateCategoryPort {
  create(category: Category): Promise<Category>
}

/**
 * Puerto para la lectura de categorías
 */
export interface ReadCategoryPort {
  findAll(filters?: CategoryFilters): Promise<Category[]>
  findById(id: number): Promise<Category | null>
}

/**
 * Puerto para la actualización de categorías
 */
export interface UpdateCategoryPort {
  update(id: number, category: Partial<Category>): Promise<Category>
}

/**
 * Puerto para la eliminación de categorías
 */
export interface DeleteCategoryPort {
  delete(id: number): Promise<void>
}
