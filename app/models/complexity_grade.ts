import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import Task from './task.js'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class ComplexityGrade extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare grade: string

  @column()
  declare complexitySlackPercentage: number

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => Task, { foreignKey: 'complexityGrade' })
  declare tasks: HasMany<typeof Task>

  static softDelete = true
}
