import { DateTime } from 'luxon'
import { BelongsTo } from '@adonisjs/lucid/types/relations'
import Role from '#models/role'
import Person from '#models/person'

/**
 * Interfaz que representa un usuario en el sistema
 * @interface IUser
 */
export interface IUser {
  id: number
  email: string
  password: string
  photo: string | null
  active: number // En la base de datos es un número (0 o 1)
  roleId: number
  personId: number
  createdAt: DateTime | null
  updatedAt: DateTime | null
  deletedAt?: DateTime | null
  role?: BelongsTo<typeof Role>
  person?: BelongsTo<typeof Person>
  $attributes?: Record<string, unknown>
  [key: string]: unknown // Para permitir propiedades adicionales del modelo User
}
