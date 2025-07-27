import { DateTime } from 'luxon'
import { BaseModel, column, hasMany, belongsTo } from '@adonisjs/lucid/orm'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import type { HasMany, BelongsTo } from '@adonisjs/lucid/types/relations'
import asanaWorkspace from './asana_workspace.js'

export default class GitlabGroup extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare gitlabId: number

  @column()
  declare path: string

  @column()
  declare description: string | null

  @column()
  declare visibility: string

  @column()
  declare parentGroupId: number | null

  @belongsTo(() => GitlabGroup, {
    foreignKey: 'parentGroupId'
  })
  declare parentGroup: BelongsTo<typeof GitlabGroup>

  @hasMany(() => GitlabGroup, {
    foreignKey: 'parentGroupId'
  })
  declare subGroups: HasMany<typeof GitlabGroup>

  /**
   * Relación con Workspace
   */
  @belongsTo(() => asanaWorkspace, {
    foreignKey: 'workspaceId'
  })
  declare workspace: BelongsTo<typeof asanaWorkspace>

  @column()
  declare workspaceId: number

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  static softDelete = true
}
