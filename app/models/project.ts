import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Person from './person.js'
import User from './user.js'
import Category from './category.js'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import AsanaWorkspace from './asana_workspace.js'
import GitlabGroup from './gitlab_group.js'

export default class Project extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare photo: string | null

  @column()
  declare description: string | null

  @column()
  declare status: 'analysis' | 'active' | 'pause' | 'finished' | 'cancelled'

  @column()
  declare personId: number

  @column()
  declare categoryId: number

  @column()
  declare workspaceId: number

  @belongsTo(() => Category)
  declare category: BelongsTo<typeof Category>

  @belongsTo(() => Person)
  declare person: BelongsTo<typeof Person>

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => AsanaWorkspace, {
    foreignKey: 'workspaceId'
  })
  declare workspace: BelongsTo<typeof AsanaWorkspace>

  @column()
  declare code: string

  @column()
  declare uuid: string

  @column()
  declare userId: number

  @column()
  declare projectGid: string | null

  @column()
  declare teamGid: string | null

  @column()
  declare webhookOn: boolean | false

  @column()
  declare autoSync: boolean | false

  @column()
  declare preferredGroupId: number | null

  @belongsTo(() => GitlabGroup, {
    foreignKey: 'preferredGroupId'
  })
  declare preferredGroup: BelongsTo<typeof GitlabGroup>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @column.dateTime()
  declare deletedAt: DateTime | null

  static softDelete = true
}
