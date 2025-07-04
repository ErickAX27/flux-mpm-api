import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class AsanaObjectiveLog extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare projectGid: string

  @column()
  declare taskGid: string

  @column()
  declare parentGid: string | null

  @column()
  declare action: string

  @column()
  declare resourceType: string

  @column()
  declare userGid: string | null

  @column()
  declare details: string | null

  @column.dateTime()
  declare eventDate: DateTime

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @column.dateTime()
  declare deletedAt: DateTime | null
}
