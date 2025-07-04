import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany, manyToMany } from '@adonisjs/lucid/orm'
import { SoftDeletes } from 'adonis-lucid-soft-deletes'
import { compose } from '@adonisjs/core/helpers'
import ComplexityGrade from './complexity_grade.js'
import TaskCategory from './task_category.js'
import Category from './category.js'
import type { HasMany, BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'

export default class Task extends compose(BaseModel, SoftDeletes) {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare objectiveId: number | null

  @column()
  declare parentTaskId: number | null

  @column()
  declare complexityGrade: number | null

  @column()
  declare developmentLevel: number | null

  @column()
  declare developerId: number

  @column()
  declare taskGid: string | null

  @column()
  declare taskCode: string | null

  @column()
  declare taskTitle: string | null

  @column()
  declare description: string | null

  @column()
  declare estimatedPessimisticMinutes: number | null

  @column()
  declare estimatedOptimisticMinutes: number | null

  @column()
  declare estimatedMinutes: number | null

  @column()
  declare actualMinutes: number | null

  @column()
  declare slackByComplexity: number | null

  @column()
  declare slackByDevelopmentLevel: number | null

  @column()
  declare implementationTimeMinutes: number | null

  @column()
  declare incidentSlack: number | null

  @column()
  declare assignedMinutes: number | null

  @column()
  declare slackPercentageGc: number | null

  @column()
  declare slackPercentageSdl: number | null

  @column()
  declare slackPercentageTotal: number | null

  @column()
  declare assignedActualMinutes: number | null

  @column()
  declare status: 'in_progress' | 'done'

  @column.dateTime()
  declare startDate: DateTime

  @column.dateTime()
  declare endDate: DateTime | null

  @column.dateTime()
  declare deletedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => ComplexityGrade, { foreignKey: 'complexityGrade' })
  declare complexityGradeRelation: BelongsTo<typeof ComplexityGrade>

  @hasMany(() => TaskCategory, { foreignKey: 'taskId' })
  declare taskCategories: HasMany<typeof TaskCategory>

  @manyToMany(() => Category, {
    pivotTable: 'task_categories',
    localKey: 'id',
    pivotForeignKey: 'task_id',
    relatedKey: 'id',
    pivotRelatedForeignKey: 'category_id'
  })
  declare categories: ManyToMany<typeof Category>

  static softDelete = true
}
