import { GetCurrentUserUsecase } from '../../../application/get-current-user/get-current-user.usecase.js'
import { AuthenticationEntity } from '../../../domain/entities/authentication.entity.js'
import { IAuthUser } from '../../../domain/types/user.interface.js'
import { GetCurrentUserRepository } from '../../repositories/get-current-user/get-current-user.repository.js'

/**
 * Controlador para obtener la información del usuario actual
 * @class GetCurrentUserController
 */
export class GetCurrentUserController {
  private readonly getCurrentUserUseCase: GetCurrentUserUsecase

  /**
   * Constructor del controlador de obtención de usuario actual.
   */
  constructor() {
    const getCurrentUserRepository = new GetCurrentUserRepository()
    this.getCurrentUserUseCase = new GetCurrentUserUsecase(getCurrentUserRepository)
  }

  /**
   * Obtiene la información del usuario actual.
   * @param {IAuthUser} user - Usuario del cual se desea obtener la información
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos del usuario
   * @throws { Error } si hay problemas de conexión con la API
   */
  async getCurrentUserInfo(user: IAuthUser): Promise<AuthenticationEntity> {
    try {
      return await this.getCurrentUserUseCase.run(user)
    } catch (error) {
      throw error
    }
  }
}
