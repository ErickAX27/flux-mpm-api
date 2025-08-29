import { DateTime } from 'luxon'

export interface Branch {
  id?: number
  name: string
  isDefault: boolean
  isProtected: boolean
  repositoryId: number
  taskId: number | null
  gitlabId?: number | null
  createdAt?: DateTime
  updatedAt?: DateTime
  deletedAt?: DateTime | null
  repository?: {
    id: number
    name: string
    gitlabId: number
  }
  task?: {
    id: number
    taskCode: string
    taskTitle: string
  }
}

export interface BranchFilters {
  repositoryId?: number
  taskId?: number
}

export interface CreateBranchRequest {
  name: string
  isDefault?: boolean
  isProtected?: boolean
  repositoryId: number
  taskId: number | null
  baseBranchId?: number
  gitlabId?: number
}

export interface UpdateBranchRequest {
  name?: string
  isDefault?: boolean
  isProtected?: boolean
  gitlabId?: number
}
