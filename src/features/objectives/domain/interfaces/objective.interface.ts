import { DateTime } from 'luxon'

export interface Objective {
  id?: number
  projectId: number
  objective: string
  code: string
  name: string
  objectiveGid?: string | null
  deletedAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}

export interface CreateObjectiveDto {
  projectId?: number
  objective: string
  code?: string
  name?: string
}

export interface UpdateObjectiveDto {
  projectId?: number
  objective?: string
  objectiveGid?: string | null
  code?: string
  name?: string
}
