import { IUser } from '../../domain/types/user.interface.js'
import { AuthenticationPorts } from '../../domain/ports/authentication.ports.js'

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
   * @param {IUser} user - Usuario que desea cerrar sesión
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   */
  async run(user: IUser): Promise<void> {
    return this.authenticationPorts.logout(user)
  }
}
