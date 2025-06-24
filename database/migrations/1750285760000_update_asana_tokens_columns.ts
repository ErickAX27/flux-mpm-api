import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'asana_tokens'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('access_token', 2000).notNullable().alter()

      table.string('refresh_token', 2000).notNullable().alter()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('access_token', 255).notNullable().alter()
      table.string('refresh_token', 255).notNullable().alter()
    })
  }
}
