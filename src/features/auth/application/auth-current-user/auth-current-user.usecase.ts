import type { AuthEntity } from '../../domain/entities/auth.entity'
import type { AuthPorts } from '../../domain/ports/auth.ports'

/**
 * Caso de uso para obtener el usuario actualmente autenticado
 * Maneja la lógica para recuperar la información del usuario en sesión
 */
export class AuthCurrentUserUseCase {
  /**
   * Constructor del caso de uso para obtener el usuario actual
   * @param {AuthPorts} authPorts Puertos de autenticación necesarios para realizar operaciones de autenticación
   */
  constructor(private readonly authPorts: AuthPorts) {}

  /**
   * Ejecuta el proceso para obtener el usuario actual
   * @returns {Promise<AuthEntity | null>} Promesa con la entidad de autenticación del usuario actual o null si no hay usuario autenticado
   * @throws {Error} Si ocurre algún problema durante la obtención del usuario
   */
  async run(): Promise<AuthEntity | null> {
    try {
      const currentUser = await this.authPorts.getCurrentUser()
      return currentUser
    } catch (error) {
      throw error
    }
  }
}
