import { LogoutAuthenticationUsecase } from '../../../application/logout-authentication/logout-authentication.usecase.js'
import { IAuthUser } from '../../../domain/types/user.interface.js'
import { LogoutRepository } from '../../repositories/logout/logout.repository.js'

/**
 * Controlador para el cierre de sesión
 * @class LogoutController
 */
export class LogoutController {
  private readonly logoutUseCase: LogoutAuthenticationUsecase

  /**
   * Constructor del controlador de cierre de sesión
   * @param {LogoutRepository} logoutRepository - Repositorio para el cierre de sesión
   */
  constructor() {
    const logoutRepository = new LogoutRepository()
    this.logoutUseCase = new LogoutAuthenticationUsecase(logoutRepository)
  }

  /**
   * Cierra la sesión del usuario
   * @param {IAuthUser} user - Usuario que desea cerrar sesión
   * @returns {Promise<void>}
   */
  async logout(user: IAuthUser): Promise<void> {
    await this.logoutUseCase.run(user)
  }
}
