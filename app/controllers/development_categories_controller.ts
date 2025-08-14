import ComplexityGrade from '#models/complexity_grade'
import DevelopmentCategory from '#models/development_category'
import RepositoryDeveloper from '#models/repository_developer'
import Role from '#models/role'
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

  async roles({ response }: HttpContext) {
    const roles = await Role.query()
    response.ok(roles)
  }

  async developersRepositories({ response }: HttpContext) {
    const developersRepositories = await RepositoryDeveloper.query()
    response.ok(developersRepositories)
  }
}
