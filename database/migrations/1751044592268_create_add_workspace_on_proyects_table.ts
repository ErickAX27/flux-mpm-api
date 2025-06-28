import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table
        .integer('workspace_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('asana_workspaces')
        .onDelete('CASCADE')
        .after('project_gid')
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('workspace_id')
    })
  }
}
