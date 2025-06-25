import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'developers'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table
        .integer('development_category_id')
        .unsigned()
        .references('id')
        .inTable('development_categories')
        .onDelete('CASCADE')
        .notNullable()
        .after('person_id')
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table
        .integer('category_id')
        .unsigned()
        .references('categories.id')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('developer_id')
        .unsigned()
        .references('developers.id')
        .onDelete('CASCADE')
        .notNullable()
      table.string('systems').notNullable()
      table.enum('activity', ['Backend', 'Frontend', 'FullStack', 'Mockup', 'DevOps']).notNullable()
      table.timestamp('start_date').notNullable()
      table.timestamp('end_date').nullable()
    })
  }
}
