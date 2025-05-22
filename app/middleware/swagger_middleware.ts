import { HttpContext } from '@adonisjs/core/http'
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from '../../config/swagger.js'

export default class SwaggerMiddleware {
  async handle({ request, response }: HttpContext, next: () => Promise<void>) {
    if (request.url() === '/api-docs') {
      return swaggerUi.setup(swaggerSpec)(request.request, response.response)
    }
    if (request.url() === '/api-docs.json') {
      return response.json(swaggerSpec)
    }
    await next()
  }
} 