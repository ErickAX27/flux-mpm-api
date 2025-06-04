import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('name').notNullable()
      table.string('photo').nullable() // Imagen opcional
      table.text('description').nullable() // Descripción opcional
      table
        .enum('status', ['analysis', 'active', 'pause', 'finished', 'cancelled'])
        .notNullable()
        .defaultTo('analysis')
      table
        .integer('person_id')
        .unsigned()
        .references('id')
        .inTable('people')
        .onDelete('CASCADE')
        .notNullable()
      //soft delete
      table.timestamp('deleted_at').nullable()
      // Timestamps
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()
    })
  }
  async down() {
    this.schema.dropTable(this.tableName)
  }
}
