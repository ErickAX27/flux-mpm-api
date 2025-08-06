import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'repository_developers'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('role', ['guest', 'planner', 'reporter', 'developer', 'maintainer', 'owner'])
        .nullable()
        .after('developer_id')
      table.timestamp('expiration_date').nullable().after('role')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('role')
      table.dropColumn('expiration_date')
    })
  }
}
