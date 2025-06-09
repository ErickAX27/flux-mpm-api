import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'objectives'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table
        .integer('project_id')
        .unsigned()
        .references('projects.id')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('developer_id')
        .unsigned()
        .references('developers.id')
        .onDelete('CASCADE')
        .notNullable()
      table
        .integer('category_id')
        .unsigned()
        .references('categories.id')
        .onDelete('CASCADE')
        .notNullable()
      table.string('objective').notNullable()
      table.enum('activity', ['Backend', 'Frontend', 'FullStack', 'Mockup', 'DevOps']).notNullable()
      table.string('code').notNullable()
      table.string('systems').notNullable()
      table.timestamp('start_date').notNullable()
      table.timestamp('end_date').nullable()
      table.timestamp('delete_at').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
