import { DateTime } from 'luxon'

/**
 * Interfaz que define la estructura de una categoría
 */
export interface Category {
  id?: number
  categoryName?: string
  categoryValue?: string
  code?: string
  deletedAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}
