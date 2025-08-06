import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'developers'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('gitlab_avatar').nullable().after('gitlab_id')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('gitlab_avatar')
    })
  }
}
