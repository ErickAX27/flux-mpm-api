import { DateTime } from 'luxon'

/**
 * Interfaz que define la estructura de una categoría
 */
export interface Category {
  id?: number
  categoryName?: string
  categoryValue?: string
  code?: string
  workspaceId?: number
  deletedAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}

/**
 * Interfaz para filtros de búsqueda de categorías
 */
export interface CategoryFilters {
  workspaceId?: number
}
