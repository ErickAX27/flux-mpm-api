import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'branches'

  async up() {
    // Eliminar la tabla branches si existe
    this.schema.dropTableIfExists(this.tableName)

    // Crear la tabla branches con la estructura correcta
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('name').notNullable()
      table.boolean('is_default').notNullable().defaultTo(false)
      table.boolean('is_protected').notNullable().defaultTo(false)
      table
        .integer('repository_id')
        .unsigned()
        .references('id')
        .inTable('repositories')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('task_id')
        .unsigned()
        .references('id')
        .inTable('tasks')
        .onDelete('CASCADE')
        .notNullable()
      table.integer('gitlab_id').nullable()
      table.timestamp('deleted_at').nullable()
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
