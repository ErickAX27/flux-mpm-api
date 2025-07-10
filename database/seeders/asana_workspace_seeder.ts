import { BaseSeeder } from '@adonisjs/lucid/seeders'
import AsanaWorkspace from '#models/asana_workspace'

/**
 * Seeder para poblar la tabla de workspaces de Asana con datos iniciales.
 */
export default class extends BaseSeeder {
  /**
   * Ejecuta el seeder para crear un workspace de Asana de ejemplo.
   * @returns {Promise<void>} Una promesa que se resuelve cuando termina el seeding.
   */
  public async run(): Promise<void> {
    await AsanaWorkspace.create({
      name: 'SuperNovaTest',
      workspaceGid: '1210619956250550',
      userId: 1
    })
  }
}
