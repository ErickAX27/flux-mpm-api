import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Person from './person.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Developer extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare personId: number

  @column()
  declare level:
    | 'SDL TRAINEE'
    | 'SDL1'
    | 'SDL2'
    | 'SDL3'
    | 'SDL TECH LEADER'
    | 'SDL HEAD LEADER'
    | 'SDL SPECIALIST'

  @column()
  declare asanaId: string

  @column()
  declare gitlabId: string

  @column.dateTime()
  declare deleteAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => Person)
  declare person: BelongsTo<typeof Person>

  static softDelete = true
}
