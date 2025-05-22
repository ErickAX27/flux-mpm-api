import type { HttpContext } from '@adonisjs/core/http'

export default class RoleCheckMiddleware {
  public async handle(
    ctx: HttpContext,
    next: () => Promise<void>,
    options: { allowedRoles: string[] } 
  ) {
    const { auth, response } = ctx

    const user = auth.user
    if (!user) {
      return response.unauthorized({ message: 'Usuario no autenticado' })
    }

    await user.load('roleId')

    if (!user.role || !options.allowedRoles.includes(user.role.name)) {
      return response.forbidden({ 
        message: `Requiere uno de estos roles: ${options.allowedRoles.join(', ')}` 
      })
    }

    await next()
  }
}