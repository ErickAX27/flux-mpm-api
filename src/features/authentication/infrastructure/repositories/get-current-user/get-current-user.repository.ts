import { AuthenticationEntity } from '../../../domain/entities/authentication.entity.js'
import { AuthenticationPorts } from '../../../domain/ports/authentication.ports.js'
import User from '../../../../../../app/models/user.js'
import { IAuthUser } from '../../../domain/types/user.interface.js'

/**
 * Repositorio que implementa la comunicación con la base de datos para obtener la información del usuario actual
 * @class GetCurrentUserRepository
 */
export class GetCurrentUserRepository implements Pick<AuthenticationPorts, 'getCurrentUser'> {
  /**
   * Obtiene la información del usuario actual
   * @param {IAuthUser} user - Usuario del cual se desea obtener la información
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos del usuario
   * @throws { Error } si hay problemas al obtener la información del usuario
   */
  async getCurrentUser(user: IAuthUser): Promise<AuthenticationEntity> {
    try {
      const foundUser = await User.find(user.id)
      if (!foundUser) {
        throw new Error('Usuario no encontrado')
      }

      const token = user.token
      if (!token) {
        throw new Error('No hay token de sesión activo')
      }

      return new AuthenticationEntity({
        authState: {
          user: {
            id: foundUser.id,
            email: foundUser.email,
            password: '[REDACTED]',
            roleId: foundUser.roleId,
            gitlabUserId: foundUser.gitlabUserId || undefined,
            photo: foundUser.photo || undefined,
            userGid: foundUser.userGid || undefined,
            personId: foundUser.personId,
            token: token
          },
          token: token,
          isAuthenticated: true
        }
      })
    } catch (error) {
      throw new Error(
        `No se pudo obtener la información del usuario: ${error instanceof Error ? error.message : 'Error desconocido'}`
      )
    }
  }
}
