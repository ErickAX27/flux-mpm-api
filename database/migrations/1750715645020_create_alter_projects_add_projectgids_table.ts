import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table.string('project_gid').nullable().after('code')
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.string('project_gid').nullable().after('code')
    })
  }
}
