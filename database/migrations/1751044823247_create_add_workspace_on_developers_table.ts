import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'developers'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('asana_id')
      table
        .integer('workspace_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('asana_workspaces')
        .onDelete('CASCADE')
        .after('gitlab_id')
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('workspace_id')
    })
  }
}
