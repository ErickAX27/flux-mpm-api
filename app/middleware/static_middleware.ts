// app/middleware/static.ts
import serveStatic from 'serve-static'
import { HttpContext } from '@adonisjs/core/http'
import { join } from 'node:path'

const staticHandler = serveStatic(join(process.cwd(), 'public'), {
  index: false,
  extensions: ['html']
})

export default class StaticMiddleware {
  async handle(ctx: HttpContext, next: () => Promise<void>) {
    const { request, response } = ctx

    await new Promise<void>((resolve, reject) => {
      staticHandler(request.request, response.response, (err) => {
        if (err) reject(err)
        else resolve()
      })
    })

    await next()
  }
}
