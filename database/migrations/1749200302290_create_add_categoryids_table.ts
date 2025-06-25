import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table
        .integer('category_id')
        .unsigned()
        .references('id')
        .inTable('categories')
        .notNullable()
        .after('person_id')
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('category_id')
    })
  }
}
