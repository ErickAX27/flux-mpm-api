import type { AuthEntity } from '../../domain/entities/auth.entity.ts'
import type { AuthPorts } from '../../domain/ports/auth.ports.ts'

/**
 * Caso de uso para el inicio de sesión de usuarios
 * Maneja la lógica de autenticación de usuarios utilizando los puertos definidos
 */
export class AuthLoginUseCase {
  /**
   * Constructor del caso de uso de inicio de sesión
   * @param {AuthPorts} authPorts Puertos de autenticación necesarios para realizar operaciones de autenticación
   */
  constructor(private readonly authPorts: AuthPorts) {}

  /**
   * Ejecuta el proceso de inicio de sesión
   * @param {AuthEntity} authEntity Entidad de autenticación con las credenciales del usuario
   * @returns {Promise<AuthEntity>} Promesa con la entidad de autenticación actualizada tras el inicio de sesión
   * @throws Error si ocurre algún problema durante el proceso de autenticación
   */
  async run(authEntity: AuthEntity): Promise<AuthEntity> {
    try {
      const newAuthEntity = await this.authPorts.login(authEntity)
      return newAuthEntity
    } catch (error) {
      throw error
    }
  }
}
