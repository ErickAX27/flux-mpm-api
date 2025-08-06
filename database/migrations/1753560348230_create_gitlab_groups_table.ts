import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'gitlab_groups'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('name').notNullable()
      table.integer('gitlab_id').notNullable()
      table.string('path').notNullable()
      table.text('description').nullable()
      table.string('visibility').notNullable()
      table
        .integer('parent_group_id')
        .unsigned()
        .references('id')
        .inTable('gitlab_groups')
        .onDelete('SET NULL')
        .nullable()
      table
        .integer('workspace_id')
        .unsigned()
        .references('id')
        .inTable('asana_workspaces')
        .onDelete('SET NULL')
        .notNullable()
      table.timestamp('deleted_at').nullable
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
