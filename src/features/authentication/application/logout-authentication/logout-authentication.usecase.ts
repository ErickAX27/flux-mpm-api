import { IAuthUser } from '../../domain/types/user.interface.js'
import { AuthenticationPorts } from '../../domain/ports/authentication.ports.js'

/**
 * Caso de uso para cerrar sesión
 * @class LogoutAuthenticationUsecase
 */
export class LogoutAuthenticationUsecase {
  /**
   * Constructor del caso de uso de cierre de sesión
   * @param {AuthenticationPorts} authenticationPorts - Puerto definido para la autenticación
   */
  constructor(private readonly authenticationPorts: Pick<AuthenticationPorts, 'logout'>) {}

  /**
   * Ejecuta el caso de uso
   * @param {IAuthUser} user - Usuario que desea cerrar sesión
   * @returns {Promise<void>}
   */
  async run(user: IAuthUser): Promise<void> {
    await this.authenticationPorts.logout(user)
  }
}
