import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'asana_tokens'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Modificar access_token para permitir tokens más largos (JWT tokens pueden ser de hasta 1000+ caracteres)
      table.string('access_token', 2000).notNullable().alter()

      // Modificar refresh_token para permitir tokens más largos
      table.string('refresh_token', 2000).notNullable().alter()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      // Revertir a la longitud original
      table.string('access_token', 255).notNullable().alter()
      table.string('refresh_token', 255).notNullable().alter()
    })
  }
}
