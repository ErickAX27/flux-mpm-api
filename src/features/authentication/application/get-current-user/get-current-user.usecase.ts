import { AuthenticationEntity } from '../../domain/entities/authentication.entity.js'
import { IAuthUser } from '../../domain/types/user.interface.js'
import { AuthenticationPorts } from '../../domain/ports/authentication.ports.js'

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
   * @param {IAuthUser} user - Usuario del cual se desea obtener la información
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a la entidad de autenticación con los datos del usuario
   */
  async run(user: IAuthUser): Promise<AuthenticationEntity> {
    return await this.authenticationPorts.getCurrentUser(user)
  }
}
