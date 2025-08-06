import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import Repository from './repository.js'
import Developer from './developer.js'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class RepositoryDeveloper extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare repositoryId: number

  @belongsTo(() => Repository)
  declare repository: BelongsTo<typeof Repository>

  @column()
  declare developerId: number

  @column()
  declare role: 'guest' | 'planner' | 'reporter' | 'developer' | 'maintainer' | 'owner' | null

  @column.dateTime()
  declare expirationDate: DateTime | null

  @belongsTo(() => Developer)
  declare developer: BelongsTo<typeof Developer>

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  static softDelete = true
}
