// app/middleware/swagger_middleware.ts
import { HttpContext } from '@adonisjs/core/http'
import { swaggerSpec } from '../../config/swagger.js'

export default class SwaggerMiddleware {
  async handle(ctx: HttpContext, next: () => Promise<void>) {
    const { request, response } = ctx

    // Servir el JSON de Swagger
    if (request.url() === '/api-docs.json') {
      return response.json(swaggerSpec)
    }

    await next()
  }
}
