import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'repositories'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .integer('group_id')
        .unsigned()
        .references('id')
        .inTable('gitlab_groups')
        .onDelete('CASCADE')
        .notNullable()
        .after('id')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign(['group_id'])
      table.dropColumn('group_id')
    })
  }
}
