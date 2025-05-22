import type { Authenticators } from '@adonisjs/auth/types'
import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Middleware de autenticación que verifica el token Bearer en el encabezado Authorization
 */
export default class AuthMiddleware {
  /**
   * URL a la que redirigir cuando la autenticación falla
   */
  redirectTo = '/login'

  async handle(
    ctx: HttpContext,
    next: NextFn,
    _options: {
      guards?: (keyof Authenticators)[]
    } = {}
  ) {
    const authHeader = ctx.request.header('Authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ctx.response.status(401).json({
        error: 'Token de autenticación no proporcionado o inválido'
      })
    }

    try {
      await ctx.auth.use('api').authenticate()
      return next()
    } catch {
      return ctx.response.status(401).json({
        error: 'Token de autenticación inválido o expirado'
      })
    }
  }
}
