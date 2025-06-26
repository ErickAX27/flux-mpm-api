import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'developers'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table.string('asana_account_gid').nullable().after('asana_id')
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.string('account_asana_gid').nullable().after('asana_id')
    })
  }
}
