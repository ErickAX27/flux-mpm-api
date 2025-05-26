import { AuthenticationPorts } from '../../../domain/ports/authentication.ports.js'
import { IAuthUser } from '../../../domain/types/user.interface.js'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

/**
 * Repositorio que implementa la comunicación con la base de datos para el proceso de logout
 * @class LogoutRepository
 */
export class LogoutRepository implements Pick<AuthenticationPorts, 'logout'> {
  /**
   * Cierra la sesión del usuario actual
   * @param {IAuthUser} user - Usuario que desea cerrar sesión
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   * @throws { Error } si hay problemas al cerrar la sesión
   */
  async logout(user: IAuthUser): Promise<void> {
    try {
      const tokenableId = user.id

      if (!tokenableId) {
        throw new Error('Usuario no válido')
      }

      // Buscar el token más reciente no expirado
      const token = await db
        .from('auth_access_tokens')
        .where('tokenable_id', tokenableId)
        .andWhere('expires_at', '>', DateTime.now().toFormat('yyyy-MM-dd HH:mm:ss'))
        .orderBy('created_at', 'desc')
        .first()

      if (!token) {
        throw new Error('No hay token activo para este usuario')
      }

      // Eliminar el token encontrado
      await db.from('auth_access_tokens').where('tokenable_id', token.id).delete()

      return void 0
    } catch (error) {
      throw new Error(
        `Error al cerrar sesión: ${error instanceof Error ? error.message : 'Error desconocido'}`
      )
    }
  }
}
