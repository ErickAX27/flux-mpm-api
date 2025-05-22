import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Role from '../../app/models/role.js'

/**
 * Seeder para crear los roles por defecto del sistema
 * Crea los roles de Super Administrador, Administrador y Usuario
 */
export default class extends BaseSeeder {
  async run(): Promise<void> {
    await Role.createMany([
      {
        name: 'Super Administrador',
        slug: 'super-administrador',
      },
      {
        name: 'Administrador',
        slug: 'administrador',
      },
      {
        name: 'Usuario',
        slug: 'usuario',
      },
    ])
  }
} 