import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table.string('user_gid').nullable().after('person_id')
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.string('user_gid').nullable().after('person_id')
    })
  }
}
