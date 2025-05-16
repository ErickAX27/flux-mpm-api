import type { AuthEntity } from '../entities/auth.entity.ts'

/**
 * Interfaz que define los puertos de autenticación
 * Define los contratos que deben implementar los repositorios de autenticación
 */
export interface AuthPorts {
  /**
   * Autentica a un usuario con las credenciales proporcionadas
   * @param {AuthEntity} credentials Las credenciales de inicio de sesión
   * @returns {Promise<AuthEntity>} Una promesa que se resuelve con el usuario autenticado
   * @throws {Error} Si las credenciales son inválidas
   */
  login(credentials: AuthEntity): Promise<AuthEntity>

  /**
   * Cierra la sesión del usuario actual
   * @returns {Promise<void>} Una promesa que se resuelve cuando el cierre de sesión se completa
   */
  logout(): Promise<void>

  /**
   * Obtiene el usuario actualmente autenticado
   * @returns {Promise<AuthEntity | null>} Una promesa que se resuelve con el usuario actual o null si no está autenticado
   */
  getCurrentUser(): Promise<AuthEntity | null>
}
