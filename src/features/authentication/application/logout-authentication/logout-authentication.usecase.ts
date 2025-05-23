import { AuthenticationPorts } from '../../domain/ports/authentication.ports.js'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Caso de uso para cerrar la sesión de un usuario
 * @class LogoutAuthenticationUsecase
 */
export class LogoutAuthenticationUsecase {
  /**
   * Constructor del caso de uso de cierre de sesión
   * @param {AuthenticationPorts} authenticationPorts - Puerto definido para la autenticación
   */
  constructor(private readonly authenticationPorts: Pick<AuthenticationPorts, 'logout'>) {}

  /**
   * Ejecuta el proceso de cierre de sesión
   * @param {HttpContext} httpContext - Contexto HTTP que contiene el objeto auth
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   */
  async run(httpContext: HttpContext): Promise<void> {
    return this.authenticationPorts.logout(httpContext)
  }
}
