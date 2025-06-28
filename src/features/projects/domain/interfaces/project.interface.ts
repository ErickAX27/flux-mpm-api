import { DateTime } from 'luxon'

export interface Project {
  id?: number
  name: string
  photo?: string | null
  description?: string | null
  status: 'analysis' | 'active' | 'pause' | 'finished' | 'cancelled'
  personId: number
  createdAt?: DateTime
  updatedAt?: DateTime
  deletedAt?: DateTime | null
  code?: string
  uuid?: string
  userId: number
  categoryId: number
  projectGid?: string | null
  workspaceId: number
  workspace?: {
    id: number
    name: string
    workspaceGid: string
    userId: number
  }
}

export interface ProjectFilters {
  status?: 'analysis' | 'active' | 'pause' | 'finished' | 'cancelled'
  workspaceId?: number
}
