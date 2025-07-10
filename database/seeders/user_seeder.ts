import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '../../app/models/user.js'
import Role from '../../app/models/role.js'
import Person from '../../app/models/person.js'

/**
 * Seeder para poblar la tabla de usuarios con datos iniciales.
 */
export default class extends BaseSeeder {
  /**
   * Ejecuta el seeder para crear usuarios de ejemplo.
   * @returns {Promise<void>} Una promesa que se resuelve cuando termina el seeding.
   */
  public async run(): Promise<void> {
    const adminRole = await Role.findBy('slug', 'super-admin')
    const userRole = await Role.findBy('slug', 'user')
    const adminPerson = await Person.findBy('firstName', 'Erick')
    const normalPerson = await Person.findBy('firstName', 'Usuario')

    if (adminRole && adminPerson) {
      await User.create({
        email: 'erickrgl.06@gmail.com',
        password: '12345678',
        photo: null,
        active: 1,
        roleId: adminRole.id,
        personId: adminPerson.id
      })
    }
    if (userRole && normalPerson) {
      await User.create({
        email: 'usuario@flux.com',
        password: 'Usuario123!',
        photo: null,
        active: 1,
        roleId: userRole.id,
        personId: normalPerson.id
      })
    }
  }
}
