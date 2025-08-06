import { DateTime } from 'luxon'

export interface GitlabGroup {
  id?: number
  name: string
  gitlabId?: number | null
  path: string
  description?: string | null
  visibility: 'private' | 'public' | 'internal'
  parentGroupId?: number | null
  workspaceId: number
  createdAt?: DateTime
  updatedAt?: DateTime
  deletedAt?: DateTime | null
  parentGroup?: GitlabGroup
  subGroups?: GitlabGroup[]
  workspace?: {
    id: number
    name: string
    workspaceGid: string
    userId: number
  }
}

export interface GitlabGroupFilters {
  workspaceId?: number
  parentGroupId?: number | null
}

export interface CreateGitlabGroupRequest {
  name: string
  gitlabId?: number | null
  path?: string
  description?: string | null
  visibility?: 'private' | 'public' | 'internal'
  parentGroupId?: number | null
  workspaceId: number
}

export interface UpdateGitlabGroupRequest {
  name?: string
  path?: string
  description?: string | null
  visibility?: 'private' | 'public' | 'internal'
}
