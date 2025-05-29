import { IUser } from '../entities/user.entity.js'

/**
 * Interfaz del repositorio de usuarios
 * @interface IUserRepository
 */
export interface IUserRepository {
  /**
   * Busca un usuario por su email
   * @param {string} email - Email del usuario
   * @returns {Promise<IUser | null>} Usuario encontrado
   */
  findByEmail(email: string): Promise<IUser | null>

  /**
   * Busca un usuario por su ID
   * @param {number} id - ID del usuario
   * @returns {Promise<IUser | null>} Usuario encontrado
   */
  findById(id: number): Promise<IUser | null>

  /**
   * Actualiza la contraseña de un usuario
   * @param {string} email - Email del usuario
   * @param {string} password - Nueva contraseña
   * @returns {Promise<IUser>} Usuario actualizado
   */
  updatePassword(email: string, password: string): Promise<IUser>

  /**
   * Genera un token de recuperación de contraseña
   * @param {string} email - Email del usuario
   * @returns {Promise<{recoveryToken: string, recoveryUrl: string}>} Token y URL de recuperación
   */
  generateRecoveryToken(email: string): Promise<{ recoveryToken: string; recoveryUrl: string }>

  /**
   * Verifica un token de recuperación de contraseña
   * @param {number} tokenId - ID del token de recuperación
   * @returns {Promise<IUser | null>} Usuario asociado al token si es válido
   * @throws {Error} Si el token es inválido o ha expirado
   */
  verifyRecoveryToken(tokenId: number): Promise<IUser | null>
}
