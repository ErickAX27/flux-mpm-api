import { DateTime } from 'luxon'
import { BaseModel, column, hasMany, belongsTo } from '@adonisjs/lucid/orm'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import Branch from './branch.js'
import Project from './project.js'
import RepositoryDeveloper from './repository_developer.js'
import ProjectRepository from './project_repository.js'
import type { HasMany, BelongsTo } from '@adonisjs/lucid/types/relations'
import GitlabGroup from './gitlab_group.js'

export default class Repository extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare gitlabId: number

  @column()
  declare name: string

  @column()
  declare url: string

  @column()
  declare description: string | null

  @column()
  declare projectId: number

  @column()
  declare groupId: number

  @belongsTo(() => GitlabGroup, {
    foreignKey: 'groupId'
  })
  declare gitlabGroup: BelongsTo<typeof GitlabGroup>

  @hasMany(() => Branch)
  declare branches: HasMany<typeof Branch>

  @hasMany(() => RepositoryDeveloper)
  declare repositoryDevelopers: HasMany<typeof RepositoryDeveloper>

  @hasMany(() => ProjectRepository)
  declare projectRepositories: HasMany<typeof ProjectRepository>

  @belongsTo(() => Project)
  declare project: BelongsTo<typeof Project>

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  static softDelete = true
}
