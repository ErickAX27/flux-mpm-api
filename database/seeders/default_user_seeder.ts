import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '../../app/models/user.js'
import Person from '../../app/models/person.js'
import Role from '../../app/models/role.js'
import { DateTime } from 'luxon'

/**
 * Seeder para crear usuarios por defecto en el sistema
 * Crea roles, un usuario administrador y un usuario normal con sus respectivos datos personales
 */
export default class extends BaseSeeder {
  /**
   * Ejecuta el seeder para crear usuarios por defecto
   */
  async run(): Promise<void> {
    // Crear roles por defecto
    const adminRole = await Role.create({
      name: 'Super Administrador',
      slug: 'super-admin'
    })

    const userRole = await Role.create({
      name: 'Usuario',
      slug: 'user'
    })

    // Crear la información de la persona administradora
    const adminPerson = await Person.create({
      firstName: 'Erick',
      lastName: 'Rangel',
      secondLastName: 'Vazquez',
      curp: null,
      rfc: null,
      phone: null,
      personalEmail: null,
      birthDate: DateTime.fromISO('1990-01-01')
    })

    // Crear el usuario administrador
    await User.create({
      email: 'erickrgl.06@gmail.com',
      password: '12345678',
      photo: null,
      active: 1,
      roleId: adminRole.id,
      personId: adminPerson.id
    })

    // Crear la información de la persona normal
    const normalPerson = await Person.create({
      firstName: 'Usuario',
      lastName: 'Flux',
      secondLastName: 'Normal',
      curp: null,
      rfc: null,
      phone: null,
      personalEmail: null,
      birthDate: DateTime.fromISO('1995-01-01')
    })

    // Crear un usuario normal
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
