import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import Person from './person.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import AsanaWorkspace from './asana_workspace.js'

export default class Developer extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare personId: number

  @column()
  declare developmentCategoryId: number

  @column()
  declare asanaAccountGid: string | null

  @column()
  declare gitlabId: string

  @column()
  declare workspaceId: number

  @column()
  declare gitlabUserId: number

  @column()
  declare gitlabAvatar: string | null

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => Person)
  declare person: BelongsTo<typeof Person>

  @belongsTo(() => AsanaWorkspace, {
    foreignKey: 'workspaceId'
  })
  declare workspace: BelongsTo<typeof AsanaWorkspace>

  static softDelete = true
}
