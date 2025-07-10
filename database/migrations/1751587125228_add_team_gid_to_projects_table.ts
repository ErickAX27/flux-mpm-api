import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('team_gid').nullable().after('project_gid')
      table.boolean('webhook_on').defaultTo(false).after('team_gid')
      table.boolean('auto_sync').defaultTo(true).after('webhook_on')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('team_gid')
      table.dropColumn('webhook_on')
      table.dropColumn('auto_sync')
    })
  }
}
