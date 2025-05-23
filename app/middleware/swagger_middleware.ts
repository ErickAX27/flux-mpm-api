// app/middleware/swagger_middleware.ts
import { HttpContext } from '@adonisjs/core/http'
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from '../../config/swagger.js'

export default class SwaggerMiddleware {
  private readonly swaggerUiHandler = swaggerUi.setup(swaggerSpec)

  async handle(ctx: HttpContext, next: () => Promise<void>) {
    const { request, response } = ctx

    if (request.url() === '/api-docs') {
      return this.serveSwaggerUI(ctx)
    }

    if (request.url() === '/api-docs.json') {
      return response.json(swaggerSpec)
    }

    await next()
  }

  private async serveSwaggerUI(ctx: HttpContext) {
    const { request, response } = ctx

    return new Promise<void>((resolve, reject) => {
      const next = (err?: unknown) => (err ? reject(err) : resolve())

      // @ts-ignore
      swaggerUi.serve({ swaggerUrl: '/api-docs.json' })(request.request, response.response, next)
    }).then(() => {
      // @ts-ignore
      this.swaggerUiHandler(request.request, response.response)
    })
  }
}
