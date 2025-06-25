import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'objectives'

  async up() {
    this.schema.table(this.tableName, (table) => {
      // Primero eliminamos la restricción de clave foránea
      table.dropForeign(['category_id'])
      table.dropForeign(['developer_id'])

      // Luego eliminamos las columnas
      table.dropColumn('category_id')
      table.dropColumn('developer_id')
      table.dropColumn('systems')
      table.dropColumn('activity')
      table.dropColumn('start_date')
      table.dropColumn('end_date')
      table.string('name').notNullable().after('code')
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
