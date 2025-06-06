import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table.string('code').notNullable()
      table.string('uuid').notNullable().unique()
      table
        .integer('user_id')
        .unsigned()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
        .notNullable()
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('code')
      table.dropColumn('uuid')
      table.dropColumn('user_id')
    })
  }
}
