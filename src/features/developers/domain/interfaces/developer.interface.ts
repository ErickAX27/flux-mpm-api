import { DateTime } from 'luxon'

/**
 * Interfaz que define la estructura de un desarrollador
 */
export interface Developer {
  id?: number
  personId?: number
  DevelopmentCategoryId: number
  asanaId: string
  gitlabId: string
  deleteAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}
