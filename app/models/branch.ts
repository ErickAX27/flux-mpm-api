import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import Repository from './repository.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Task from './task.js'

export default class Branch extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare isDefault: boolean

  @column()
  declare isProtected: boolean

  @column()
  declare repositoryId: number

  @column()
  declare taskId: number | null

  @belongsTo(() => Task)
  declare task: BelongsTo<typeof Task>

  @belongsTo(() => Repository)
  declare repository: BelongsTo<typeof Repository>

  @column()
  declare gitlabId: number | null

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  static softDelete = true
}
