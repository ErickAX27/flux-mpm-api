import { AuthenticationEntity } from '../../domain/entities/authentication.entity.js'
import { AuthenticationPorts } from '../../domain/ports/authentication.ports.js'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Caso de uso para obtener la información del usuario actual
 * @class GetCurrentUserUsecase
 */
export class GetCurrentUserUsecase {
  /**
   * Constructor del caso de uso de obtención de usuario actual
   * @param {AuthenticationPorts} authenticationPorts - Puerto definido para la autenticación
   */
  constructor(private readonly authenticationPorts: Pick<AuthenticationPorts, 'getCurrentUser'>) {}

  /**
   * Ejecuta el proceso de obtención del usuario actual
   * @param {HttpContext} httpContext - Contexto HTTP que contiene el objeto auth
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a la entidad de autenticación con los datos del usuario
   */
  async run(httpContext: HttpContext): Promise<AuthenticationEntity> {
    return this.authenticationPorts.getCurrentUser(httpContext)
  }
}
