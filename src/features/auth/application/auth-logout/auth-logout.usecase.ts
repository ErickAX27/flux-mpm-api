import type { AuthPorts } from '../../domain/ports/auth.ports.ts'

/**
 * Caso de uso para cerrar la sesión del usuario
 * Maneja la lógica para finalizar la sesión del usuario autenticado
 */
export class AuthLogoutUseCase {
  /**
   * Constructor del caso de uso para cerrar sesión
   * @param {AuthPorts} authPorts Puertos de autenticación necesarios para realizar operaciones de autenticación
   */
  constructor(private readonly authPorts: AuthPorts) {}

  /**
   * Ejecuta el proceso de cierre de sesión
   * @returns {Promise<void>} Promesa que se resuelve cuando el cierre de sesión se completa
   * @throws {Error} Si ocurre algún problema durante el cierre de sesión
   */
  async run(): Promise<void> {
    try {
      await this.authPorts.logout()
    } catch (error) {
      throw error
    }
  }
}
