import ComplexityGrade from '#models/complexity_grade'
import DevelopmentCategory from '#models/development_category'
import type { HttpContext } from '@adonisjs/core/http'

export default class DevelopmentCategoriesController {
  async show({ response }: HttpContext) {
    const developmentCategories = await DevelopmentCategory.query()
    response.ok(developmentCategories)
  }

  async complexityGrades({ response }: HttpContext) {
    const developmentCategories = await ComplexityGrade.query()
    response.ok(developmentCategories)
  }
}
