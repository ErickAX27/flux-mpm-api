import { BaseSeeder } from '@adonisjs/lucid/seeders'
import DevelopmentCategory from '#models/development_category'

/**
 * Seeder para poblar la tabla de categorías de desarrollo con datos iniciales.
 */
export default class extends BaseSeeder {
  /**
   * Ejecuta el seeder para crear las categorías de desarrollo.
   * @returns {Promise<void>} Una promesa que se resuelve cuando termina el seeding.
   */
  public async run(): Promise<void> {
    await DevelopmentCategory.createMany([
      { name: 'SDL_TRAINEE', description: 'practicante', slackPercentage: 20.0 },
      { name: 'SDL1', description: 'Desarrollador', slackPercentage: 15.0 },
      { name: 'SDL TECHLEADER', description: 'Desarrollador Tecnico', slackPercentage: 3.0 },
      { name: 'SDL HEAD LEADER', description: 'Desarrollador Jefe', slackPercentage: 3.0 },
      { name: 'SDL SENIOR SPECIALIST', description: 'Desarrollador Senior', slackPercentage: 3.0 }
    ])
  }
}
