import { DateTime } from 'luxon'

export interface Objective {
  id?: number
  projectId: number
  developerId: number
  categoryId: number
  objective: string
  activity: 'Backend' | 'Frontend' | 'FullStack' | 'Mockup' | 'DevOps'
  code: string
  systems: string
  startDate: DateTime
  endDate: DateTime | null
  deleteAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}

export interface CreateObjectiveDto {
  projectId: number
  developerId: number
  categoryId: number
  objective: string
  activity: 'Backend' | 'Frontend' | 'FullStack' | 'Mockup' | 'DevOps'
  startDate: DateTime
  endDate?: DateTime
  systemsIds: number[] // IDs de las categorías adicionales
}

export interface UpdateObjectiveDto {
  projectId?: number
  developerId?: number
  categoryId?: number
  objective?: string
  activity?: 'Backend' | 'Frontend' | 'FullStack' | 'Mockup' | 'DevOps'
  code?: string
  systems?: string
  startDate?: DateTime
  endDate?: DateTime
}
