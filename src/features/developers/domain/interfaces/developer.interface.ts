import { DateTime } from 'luxon'

/**
 * Interfaz que define la estructura de un desarrollador
 */
export interface Developer {
  id?: number
  personId?: number
  developmentCategoryId: number
  asanaAccountGid?: string | null
  gitlabId: string
  workspaceId?: number
  workspace?: {
    id: number
    name: string
    workspaceGid: string
    userId: number
  }
  deleteAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}

/**
 * Interfaz para filtros de búsqueda de desarrolladores
 */
export interface DeveloperFilters {
  workspaceId?: number
}
