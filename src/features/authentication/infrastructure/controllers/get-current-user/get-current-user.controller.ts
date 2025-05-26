import { GetCurrentUserUsecase } from '../../../application/get-current-user/get-current-user.usecase.js'
import { AuthenticationEntity } from '../../../domain/entities/authentication.entity.js'
import { GetCurrentUserRepository } from '../../repositories/get-current-user/get-current-user.repository.js'
import { IUser } from '../../../domain/types/user.interface.js'

/**
 * Controlador para obtener la información del usuario actual
 * @class GetCurrentUserController
 */
export class GetCurrentUserController {
  private getCurrentUser: GetCurrentUserUsecase

  /**
   * Constructor del controlador de obtención de usuario actual.
   */
  constructor() {
    const getCurrentUserRepository = new GetCurrentUserRepository()
    this.getCurrentUser = new GetCurrentUserUsecase(getCurrentUserRepository)
  }

  /**
   * Obtiene la información del usuario actual.
   * @param {IUser} user - Usuario del cual se desea obtener la información
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos del usuario
   * @throws { Error } si hay problemas de conexión con la API
   */
  async getCurrentUserInfo(user: IUser): Promise<AuthenticationEntity> {
    try {
      return await this.getCurrentUser.run(user)
    } catch (error) {
      throw error
    }
  }
}
