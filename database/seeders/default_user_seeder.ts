import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '../../app/models/user.js'
import Person from '../../app/models/person.js'
import Role from '../../app/models/role.js'
import { DateTime } from 'luxon'
import DevelopmentCategory from '#models/development_category'
import AsanaWorkspace from '#models/asana_workspace'
import ComplexityGrade from '../../app/models/complexity_grade.js'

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

    await AsanaWorkspace.create({
      name: 'SuperNovaTest',
      workspaceGid: '1210619956250550',
      userId: 1
    })

    await ComplexityGrade.createMany([
      {
        grade: '0',
        complexitySlackPercentage: 0
      },
      {
        grade: '1',
        complexitySlackPercentage: 5
      },
      {
        grade: '5',
        complexitySlackPercentage: 25
      },
      {
        grade: '8',
        complexitySlackPercentage: 35
      },
      {
        grade: '13',
        complexitySlackPercentage: 40
      },
      {
        grade: '20',
        complexitySlackPercentage: 50
      }
    ])

    await DevelopmentCategory.createMany([
      {
        name: 'SDL_TRAINEE',
        description: 'practicante',
        slackPercentage: 20.0
      },
      {
        name: 'SDL1',
        description: 'Desarrollador',
        slackPercentage: 15.0
      },
      {
        name: 'SDL TECHLEADER',
        description: 'Desarrollador Tecnico',
        slackPercentage: 3.0
      },
      {
        name: 'SDL HEAD LEADER',
        description: 'Desarrollador Jefe',
        slackPercentage: 3.0
      },
      {
        name: 'SDL SENIOR SPECIALIST',
        description: 'Desarrollador Senior',
        slackPercentage: 3.0
      }
    ])
  }
}
