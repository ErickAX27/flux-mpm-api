import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'asana_objective_logs'

  async up() {
    this.schema.table(this.tableName, (table) => {
      table
        .integer('objective_id')
        .unsigned()
        .references('id')
        .inTable('objectives')
        .onDelete('SET NULL')
        .nullable()
      table
        .integer('project_id')
        .unsigned()
        .references('id')
        .inTable('projects')
        .onDelete('SET NULL')
        .nullable()

      // Agregar índices para mejorar el rendimiento de las consultas
      table.index(['objective_id'])
      table.index(['project_id'])
      table.index(['task_gid'])
      table.index(['project_gid'])
    })
  }

  async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropIndex(['objective_id'])
      table.dropIndex(['project_id'])
      table.dropIndex(['task_gid'])
      table.dropIndex(['project_gid'])
      table.dropColumn('objective_id')
      table.dropColumn('project_id')
    })
  }
}
