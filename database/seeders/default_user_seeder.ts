import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '../../app/models/user.js'
import Person from '../../app/models/person.js'
import { DateTime } from 'luxon'

/**
 * Seeder para crear usuarios por defecto en el sistema
 * Crea un usuario administrador y un usuario normal con sus respectivos datos personales
 */
export default class extends BaseSeeder {
  async run(): Promise<void> {
    // Crear el usuario administrador
    const adminUser = await User.create({
      email: 'erickrgl.06@gmail.com',
      password: '12345678',
      photo: null,
      active: 1,
      roleId: 1 // ID del rol Super Administrador
    })

    // Crear la información de la persona
    await Person.create({
      firstName: 'Erick',
      lastName: 'Rangel',
      secondLastName: 'Vazquez',
      curp: null,
      rfc: null,
      phone: null,
      personalEmail: null,
      birthDate: DateTime.fromISO('1990-01-01'),
      userId: adminUser.id
    })

    // Crear un usuario normal
    const normalUser = await User.create({
      email: 'usuario@flux.com',
      password: 'Usuario123!',
      photo: null,
      active: 1,
      roleId: 3 // ID del rol Usuario
    })

    // Crear la información de la persona
    await Person.create({
      firstName: 'Usuario',
      lastName: 'Flux',
      secondLastName: 'Normal',
      curp: null,
      rfc: null,
      phone: null,
      personalEmail: null,
      birthDate: DateTime.fromISO('1995-01-01'),
      userId: normalUser.id
    })
  }
}