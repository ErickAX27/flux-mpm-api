import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'asana_objective_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('project_gid').notNullable() // Proyecto relacionado
      table.string('task_gid').notNullable() // Tarea o subtarea relacionada
      table.string('parent_gid').nullable() // Si es subtarea, aquí el padre (objetivo)
      table.string('action').notNullable() // Acción: added, changed, deleted, etc.
      table.string('resource_type').notNullable() // Tipo de recurso: task, project, etc.
      table.string('user_gid').nullable() // Usuario que hizo el cambio (opcional)
      table.text('details').nullable() // Detalles adicionales
      table.timestamp('event_date').defaultTo(this.now()) // Fecha del evento (hora de recepcion el evento)
      table.timestamp('deleted_at').nullable() // Para soft delete
      table.timestamp('created_at').defaultTo(this.now()) // Fecha de creación
      table.timestamp('updated_at').defaultTo(this.now()) // Fecha de actualización
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
