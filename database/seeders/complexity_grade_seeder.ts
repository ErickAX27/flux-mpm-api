import { BaseSeeder } from '@adonisjs/lucid/seeders'
import ComplexityGrade from '../../app/models/complexity_grade.js'

/**
 * Seeder para poblar la tabla de grados de complejidad con datos iniciales.
 */
export default class extends BaseSeeder {
  /**
   * Ejecuta el seeder para crear los grados de complejidad.
   * @returns {Promise<void>} Una promesa que se resuelve cuando termina el seeding.
   */
  public async run(): Promise<void> {
    await ComplexityGrade.createMany([
      { grade: '0', complexitySlackPercentage: 0 },
      { grade: '1', complexitySlackPercentage: 5 },
      { grade: '5', complexitySlackPercentage: 25 },
      { grade: '8', complexitySlackPercentage: 35 },
      { grade: '13', complexitySlackPercentage: 40 },
      { grade: '20', complexitySlackPercentage: 50 }
    ])
  }
}
