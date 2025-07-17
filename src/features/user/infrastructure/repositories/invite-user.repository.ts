/**
 * Repositorio para la gestión de invitaciones de usuario.
 * Implementa la generación de tokens y links firmados para invitación.
 *
 * @module InviteUserRepository
 */
import { IUserRepository } from '../../domain/repositories/user.repository.js'
import User from '#models/user'
import env from '#start/env'
import { IToken } from '../../../authentication/infrastructure/repositories/login-api/types/token.interface.js'

/**
 * Clase que implementa la lógica de invitación de usuarios.
 */
export class InviteUserRepository implements IUserRepository {
  /**
   * Método no implementado: buscar usuario por email.
   * @throws Error siempre, método no implementado.
   * @returns {Promise<never>} Nunca retorna, siempre lanza error.
   */
  async findByEmail(): Promise<never> {
    throw new Error('Método no implementado en InviteUserRepository')
  }

  /**
   * Método no implementado: buscar usuario por ID.
   * @throws Error siempre, método no implementado.
   * @returns {Promise<never>} Nunca retorna, siempre lanza error.
   */
  async findById(): Promise<never> {
    throw new Error('Método no implementado en InviteUserRepository')
  }

  /**
   * Método no implementado: actualizar contraseña de usuario.
   * @throws Error siempre, método no implementado.
   * @returns {Promise<never>} Nunca retorna, siempre lanza error.
   */
  async updatePassword(): Promise<never> {
    throw new Error('Método no implementado en InviteUserRepository')
  }

  /**
   * Método no implementado: generar token de recuperación.
   * @throws Error siempre, método no implementado.
   * @returns {Promise<never>} Nunca retorna, siempre lanza error.
   */
  async generateRecoveryToken(): Promise<never> {
    throw new Error('Método no implementado en InviteUserRepository')
  }

  /**
   * Método no implementado: verificar token de recuperación.
   * @throws Error siempre, método no implementado.
   * @returns {Promise<never>} Nunca retorna, siempre lanza error.
   */
  async verifyRecoveryToken(): Promise<never> {
    throw new Error('Método no implementado en InviteUserRepository')
  }

  /**
   * Genera un token de invitación y un link firmado para registro.
   * @param {User} inviter Instancia del usuario autenticado que invita.
   * @param {string} email Correo electrónico del usuario a invitar.
   * @returns {Promise<{ invitationToken: string; invitationUrl: string }>} Token y URL de invitación.
   */
  async generateInvitationToken(
    inviter: User,
    email: string
  ): Promise<{ invitationToken: string; invitationUrl: string }> {
    // Generar token OAT en nombre del usuario autenticado (inviter)
    const token = await User.accessTokens.create(inviter, ['user-invite'], { expiresIn: '24h' })
    const tokenJson = (token.toJSON ? token.toJSON() : token) as IToken
    const invitationToken = tokenJson.token

    // Incluir el email como query param para prellenado
    const invitationUrl = `${env.get('APP_URL')}/register?token=${invitationToken}&email=${encodeURIComponent(email)}`

    return {
      invitationToken,
      invitationUrl
    }
  }
}
