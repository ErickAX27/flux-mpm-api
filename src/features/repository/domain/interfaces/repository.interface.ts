import { DateTime } from 'luxon'

export interface Repository {
  id?: number
  gitlabId?: number | null
  name: string
  url: string
  description?: string | null
  projectId: number
  groupId: number
  createdAt?: DateTime
  updatedAt?: DateTime
  deletedAt?: DateTime | null
  project?: {
    id: number
    name: string
    code: string
    preferredGroupId?: number | null
  }
  gitlabGroup?: {
    id: number
    name: string
    gitlabId: number
    path: string
  }
  developers?: Developer[]
}

export interface Developer {
  id: number
  personId: number
  gitlabUserId: number
  role?: 'guest' | 'planner' | 'reporter' | 'developer' | 'maintainer' | 'owner' | null
  expirationDate?: DateTime | null
  person?: {
    id: number
    name: string
    email: string
  }
}

export interface RepositoryFilters {
  projectId?: number
  groupId?: number
}

export interface CreateRepositoryRequest {
  name: string
  gitlabId?: number | null
  url?: string
  description?: string | null
  projectId: number
  groupId?: number
}

export interface UpdateRepositoryRequest {
  name?: string
  url?: string
  description?: string | null
}

export interface DispatchProjectRequest {
  projectId: number
  groupId: number
}

export interface AddDeveloperRequest {
  repositoryId: number
  developerId: number
  role?: 'guest' | 'planner' | 'reporter' | 'developer' | 'maintainer' | 'owner' | null
  expirationDate?: DateTime | null
}

export interface RemoveDeveloperRequest {
  repositoryId: number
  developerId: number
}
