import { DateTime } from 'luxon'

/**
 * Interfaz que define la estructura de un workspace
 */
export interface Workspace {
  id?: number
  name: string
  workspaceGid: string
  userId: number
  deletedAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}

/**
 * Interfaz para filtros de búsqueda de workspaces
 */
export interface WorkspaceFilters {
  userId?: number
}
