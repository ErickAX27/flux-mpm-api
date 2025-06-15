import DevelopmentCategory from '#models/development_category'
import type { HttpContext } from '@adonisjs/core/http'

export default class DevelopmentCategoriesController {
  async show({ response }: HttpContext) {
    const developmentCategories = await DevelopmentCategory.query()
    response.ok(developmentCategories)
  }
}
