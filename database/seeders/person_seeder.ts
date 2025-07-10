import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Person from '../../app/models/person.js'
import { DateTime } from 'luxon'

/**
 * Seeder para poblar la tabla de personas con datos iniciales.
 */
export default class extends BaseSeeder {
  /**
   * Ejecuta el seeder para crear personas de ejemplo.
   * @returns {Promise<void>} Una promesa que se resuelve cuando termina el seeding.
   */
  public async run(): Promise<void> {
    await Person.createMany([
      {
        firstName: 'Erick',
        lastName: 'Rangel',
        secondLastName: 'Vazquez',
        curp: null,
        rfc: null,
        phone: null,
        personalEmail: null,
        birthDate: DateTime.fromISO('1990-01-01')
      },
      {
        firstName: 'Usuario',
        lastName: 'Flux',
        secondLastName: 'Normal',
        curp: null,
        rfc: null,
        phone: null,
        personalEmail: null,
        birthDate: DateTime.fromISO('1995-01-01')
      }
    ])
  }
}
