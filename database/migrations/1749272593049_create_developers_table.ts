import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'developers'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table
        .integer('person_id')
        .unsigned()
        .references('id')
        .inTable('people')
        .onDelete('CASCADE')
        .notNullable()
      table.enum('level', [
        'SDL TRAINEE',
        'SDL1',
        'SDL2',
        'SDL3',
        'SDL TECH LEADER',
        'SDL HEAD LEADER',
        'SDL SPECIALIST'
      ])
      table.string('asana_id').notNullable()
      table.string('gitlab_id').notNullable()
      table.timestamp('delete_at').nullable().defaultTo(null)
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
