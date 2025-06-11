import { DateTime } from 'luxon'

/**
 * Interfaz que define la estructura de una persona en el sistema
 */
export interface Person {
  id?: number
  firstName: string
  lastName: string
  secondLastName?: string | null
  curp?: string | null
  rfc?: string | null
  phone?: string | null
  personalEmail: string | null
  birthDate: DateTime
  createdAt?: DateTime
  updatedAt?: DateTime | null
  deletedAt?: DateTime | null
}
