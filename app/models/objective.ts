import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Category from './category.js'
import Developer from './developer.js'
import Project from './project.js'

export default class Objective extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare projectId: number

  @column()
  declare developerId: number

  @column()
  declare categoryId: number

  @column()
  declare objective: string

  @column()
  declare activity: 'Backend' | 'Frontend' | 'FullStack' | 'Mockup' | 'DevOps'

  @column()
  declare code: string

  @column()
  declare systems: string

  @column.dateTime()
  declare startDate: DateTime

  @column.dateTime()
  declare endDate: DateTime | null

  @column.dateTime()
  declare deleteAt: DateTime

  @belongsTo(() => Project)
  declare project: BelongsTo<typeof Project>

  @belongsTo(() => Developer)
  declare developer: BelongsTo<typeof Developer>

  @belongsTo(() => Category)
  declare category: BelongsTo<typeof Category>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}
