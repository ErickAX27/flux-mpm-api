import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import AsanaWorkspace from './asana_workspace.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Category extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare categoryName: string

  @column()
  declare categoryValue: string

  @column()
  declare code: string

  @column()
  declare workspaceId: number

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => AsanaWorkspace)
  declare workspace: BelongsTo<typeof AsanaWorkspace>

  static softDelete = true
}
