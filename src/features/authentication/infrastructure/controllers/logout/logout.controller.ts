import { LogoutAuthenticationUsecase } from '../../../application/logout-authentication/logout-authentication.usecase.js'
import { LogoutRepository } from '../../repositories/logout/logout.repository.js'
import { IUser } from '../../../domain/types/user.interface.js'

/**
 * Controlador para el cierre de sesión de usuarios
 * @class LogoutController
 */
export class LogoutController {
  private logoutAuthentication: LogoutAuthenticationUsecase

  /**
   * Constructor del controlador de cierre de sesión.
   */
  constructor() {
    const logoutRepository = new LogoutRepository()
    this.logoutAuthentication = new LogoutAuthenticationUsecase(logoutRepository)
  }

  /**
   * Procesa la solicitud de cierre de sesión de un usuario.
   * @param {IUser} user - Usuario que desea cerrar sesión
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   * @throws { Error } si hay problemas de conexión con la API
   */
  async logout(user: IUser): Promise<void> {
    try {
      await this.logoutAuthentication.run(user)
    } catch (error) {
      throw error
    }
  }
}
