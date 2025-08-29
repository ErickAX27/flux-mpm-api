import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'branches'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Drop the existing foreign key constraint
      table.dropForeign(['task_id'])

      // Modify the task_id column to be nullable
      table.integer('task_id').unsigned().nullable().alter()

      // Re-add the foreign key constraint with nullable option
      table.foreign('task_id').references('id').inTable('tasks').onDelete('CASCADE')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      // Drop the foreign key constraint
      table.dropForeign(['task_id'])

      // Modify the task_id column back to not nullable
      table.integer('task_id').unsigned().notNullable().alter()

      // Re-add the foreign key constraint
      table.foreign('task_id').references('id').inTable('tasks').onDelete('CASCADE')
    })
  }
}
