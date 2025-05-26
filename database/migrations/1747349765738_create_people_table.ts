import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'people'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable().primary()
      table.string('first_name').notNullable()
      table.string('last_name').notNullable()
      table.string('second_last_name').nullable()
      table.string('curp').nullable()
      table.string('rfc').nullable().unique()
      table.string('phone').nullable()
      table.string('personal_email').nullable()
      table.date('birth_date').notNullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')
      table.timestamp('deleted_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
