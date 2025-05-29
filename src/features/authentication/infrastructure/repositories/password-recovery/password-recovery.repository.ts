import { IUserRepository } from '../../../domain/repositories/user.repository.interface.js'
import User from '#models/user'
import env from '#start/env'
import { IToken } from '../login-api/types/token.interface.js'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import { IUser } from '../../../domain/entities/user.entity.js'

/**
 * Implementación del repositorio de usuarios para la recuperación de contraseña
 * @class PasswordRecoveryRepository
 * @implements {IUserRepository}
 */
export class PasswordRecoveryRepository implements IUserRepository {
  /**
   * Convierte un modelo User a la interfaz IUser
   * @param {User | null} user - Modelo de usuario de AdonisJS
   * @returns {IUser | null} Usuario convertido a la interfaz IUser
   */
  private convertToIUser(user: User | null): IUser | null {
    if (!user) return null

    const iUser: IUser = {
      id: user.id,
      email: user.email,
      password: user.password,
      photo: user.photo,
      active: user.active,
      roleId: user.roleId,
      personId: user.personId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      deletedAt: user.deletedAt,
      role: user.role,
      person: user.person,
      $attributes: user.$attributes
    }

    return iUser
  }

  /**
   * Busca un usuario por su email
   * @param {string} email - Email del usuario
   * @returns {Promise<IUser | null>} Usuario encontrado
   */
  async findByEmail(email: string): Promise<IUser | null> {
    const user = await User.findBy('email', email)
    return this.convertToIUser(user)
  }

  /**
   * Busca un usuario por su ID
   * @param {number} id - ID del usuario
   * @returns {Promise<IUser | null>} Usuario encontrado
   */
  async findById(id: number): Promise<IUser | null> {
    const user = await User.find(id)
    return this.convertToIUser(user)
  }

  /**
   * Actualiza la contraseña de un usuario
   * @param {string} email - Email del usuario
   * @param {string} password - Nueva contraseña
   * @returns {Promise<IUser>} Usuario actualizado
   * @throws {Error} Si el usuario no existe
   */
  async updatePassword(email: string, password: string): Promise<IUser> {
    const user = await User.findBy('email', email)
    if (!user) {
      throw new Error('Usuario no encontrado')
    }

    user.password = password
    await user.save()
    const updatedUser = this.convertToIUser(user)
    if (!updatedUser) {
      throw new Error('Error al convertir el usuario')
    }
    return updatedUser
  }

  /**
   * Genera un token de recuperación de contraseña
   * @param {string} email - Email del usuario
   * @returns {Promise<{recoveryToken: string, recoveryUrl: string}>} Token y URL de recuperación
   * @throws {Error} Si el usuario no existe
   */
  async generateRecoveryToken(
    email: string
  ): Promise<{ recoveryToken: string; recoveryUrl: string }> {
    const user = await User.findBy('email', email)
    if (!user) {
      throw new Error('Usuario no encontrado')
    }

    const token = await User.accessTokens.create(user, ['password-recovery'], { expiresIn: '5m' })
    const tokenJson = (token.toJSON ? token.toJSON() : token) as IToken
    const recoveryToken = tokenJson.token

    const recoveryUrl = `${env.get('APP_URL')}/reset-password?token=${recoveryToken}`

    return {
      recoveryToken,
      recoveryUrl
    }
  }

  /**
   * Verifica un token de recuperación de contraseña
   * @param {number} tokenId - ID del token de recuperación
   * @returns {Promise<IUser | null>} Usuario asociado al token si es válido
   * @throws {Error} Si el token es inválido o ha expirado
   */
  async verifyRecoveryToken(tokenId: number): Promise<IUser | null> {
    try {
      // Buscar el token en la base de datos
      const tokenRecord = await db
        .from('auth_access_tokens')
        .where('tokenable_id', tokenId)
        .andWhere('expires_at', '>', DateTime.now().toFormat('yyyy-MM-dd HH:mm:ss'))
        .andWhere('abilities', '["password-recovery"]')
        .first()

      if (!tokenRecord) {
        throw new Error('Token inválido o expirado')
      }

      // Eliminar el token de la base de datos después de validarlo
      await db.from('auth_access_tokens').where('id', tokenRecord.id).delete()

      const user = await User.find(tokenRecord.tokenable_id)
      if (!user) {
        throw new Error('Usuario no encontrado')
      }

      return this.convertToIUser(user)
    } catch {
      throw new Error('Token inválido o expirado')
    }
  }
}
