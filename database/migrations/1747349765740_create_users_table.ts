import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 *
 */
export default class extends BaseSchema {
  protected tableName = 'users'

  /**
   *
   */
  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable().primary()
      table.string('email', 254).notNullable().unique()
      table.string('password').notNullable()
      table.string('photo').nullable()
      table.tinyint('active').notNullable().defaultTo(1)
      table.integer('role_id').unsigned().references('id').inTable('roles').notNullable()
      table
        .integer('person_id')
        .unsigned()
        .references('id')
        .inTable('people')
        .onDelete('CASCADE')
        .notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.timestamp('deleted_at').nullable()
    })
  }

  /**
   *
   */
  async down() {
    this.schema.dropTable(this.tableName)
  }
}
