import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'tasks'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table
        .integer('objective_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('objectives')
        .onDelete('SET NULL')
        .index()
      table
        .integer('parent_task_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('tasks')
        .onDelete('SET NULL')
        .index()
      table
        .integer('complexity_grade')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('complexity_grades')
        .onDelete('SET NULL')
        .index()
      table
        .integer('development_level')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('development_categories')
        .onDelete('SET NULL')
      table
        .integer('developer_id')
        .unsigned()
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('developers')
        .onDelete('CASCADE')
        .index()
      table.string('task_code', 100).nullable()
      table.string('task_title', 200).nullable()
      table.text('description').nullable()
      table.integer('estimated_pessimistic_minutes').nullable().unsigned()
      table.integer('estimated_optimistic_minutes').nullable().unsigned()
      table.integer('estimated_minutes').nullable()
      table.integer('actual_minutes').nullable()
      table.integer('slack_by_complexity').nullable()
      table.integer('slack_by_development_level').nullable()
      table.integer('implementation_time_minutes').nullable()
      table.integer('incident_slack').nullable()
      table.integer('assigned_minutes').nullable()
      table.float('slack_percentage_gc').nullable()
      table.float('slack_percentage_sdl').nullable()
      table.float('slack_percentage_total').nullable()
      table.float('assigned_actual_minutes').nullable()
      table.timestamp('start_date').nullable()
      table.timestamp('end_date').nullable()
      table.enum('status', ['in_progress', 'done'])
      table.string('task_gid').nullable() // Asana task GID
      table.timestamp('deleted_at').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
