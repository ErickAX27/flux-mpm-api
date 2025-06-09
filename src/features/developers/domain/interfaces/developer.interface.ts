import { DateTime } from 'luxon'

/**
 * Interfaz que define la estructura de un desarrollador
 */
export interface Developer {
  id?: number
  personId: number
  level:
    | 'SDL TRAINEE'
    | 'SDL1'
    | 'SDL2'
    | 'SDL3'
    | 'SDL TECH LEADER'
    | 'SDL HEAD LEADER'
    | 'SDL SPECIALIST'
  asanaId: string
  gitlabId: string
  deleteAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}
