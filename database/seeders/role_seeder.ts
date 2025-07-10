import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Role from '../../app/models/role.js'

/**
 * Seeder para poblar la tabla de roles con datos iniciales.
 */
export default class extends BaseSeeder {
  /**
   * Ejecuta el seeder para crear roles de ejemplo.
   * @returns {Promise<void>} Una promesa que se resuelve cuando termina el seeding.
   */
  public async run(): Promise<void> {
    await Role.createMany([
      {
        name: 'Super Administrador',
        slug: 'super-admin'
      },
      {
        name: 'Usuario',
        slug: 'user'
      }
    ])
  }
}
