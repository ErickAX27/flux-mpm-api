/**
 * Repositorio para manejar el almacenamiento seguro de tokens de Asana.
 * Los tokens se guardan encriptados en la base de datos.
 */
import { DateTime } from 'luxon'
import AsanaToken from '#models/asana_token'
import type {
  AsanaTokenRepositoryInterface,
  AsanaToken as AsanaTokenInterface
} from '../../domain/interfaces/asana-token-repository.interface.js'

/**
 * Repositorio para manejar tokens de Asana
 */
export class AsanaTokenRepository implements AsanaTokenRepositoryInterface {
  /**
   * Encuentra un token por el ID del usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<AsanaTokenInterface | null>} Token encontrado o null
   */
  async findByUserId(userId: number): Promise<AsanaTokenInterface | null> {
    const token = await AsanaToken.query().where('userId', userId).first()

    if (!token) {
      return null
    }

    return {
      id: token.id,
      userId: token.userId,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: token.expiresAt,
      createdAt: token.createdAt,
      updatedAt: token.updatedAt
    }
  }

  /**
   * Crea un nuevo token
   * @param {AsanaTokenInterface} token - Datos del token a crear
   * @returns {Promise<AsanaTokenInterface>} Token creado
   */
  async create(token: AsanaTokenInterface): Promise<AsanaTokenInterface> {
    const newToken = await AsanaToken.create({
      userId: token.userId,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: token.expiresAt
    })

    return {
      id: newToken.id,
      userId: newToken.userId,
      accessToken: newToken.accessToken,
      refreshToken: newToken.refreshToken,
      expiresAt: newToken.expiresAt,
      createdAt: newToken.createdAt,
      updatedAt: newToken.updatedAt
    }
  }

  /**
   * Crea o actualiza un token para un usuario específico
   * @param {number} userId - ID del usuario
   * @param {string} accessToken - Token de acceso
   * @param {string} refreshToken - Token de refresco
   * @param {string} expiresAt - Fecha de expiración
   * @returns {Promise<AsanaTokenInterface>} Token creado o actualizado
   */
  async createOrUpdateForUser(
    userId: number,
    accessToken: string,
    refreshToken: string,
    expiresAt: string
  ): Promise<AsanaTokenInterface> {
    const existingToken = await AsanaToken.query().where('userId', userId).first()

    if (existingToken) {
      // Actualizar token existente
      existingToken.accessToken = accessToken
      existingToken.refreshToken = refreshToken
      existingToken.expiresAt = expiresAt
      await existingToken.save()

      return {
        id: existingToken.id,
        userId: existingToken.userId,
        accessToken: existingToken.accessToken,
        refreshToken: existingToken.refreshToken,
        expiresAt: existingToken.expiresAt,
        createdAt: existingToken.createdAt,
        updatedAt: existingToken.updatedAt
      }
    } else {
      // Crear nuevo token
      const newToken = await AsanaToken.create({
        userId,
        accessToken,
        refreshToken,
        expiresAt
      })

      return {
        id: newToken.id,
        userId: newToken.userId,
        accessToken: newToken.accessToken,
        refreshToken: newToken.refreshToken,
        expiresAt: newToken.expiresAt,
        createdAt: newToken.createdAt,
        updatedAt: newToken.updatedAt
      }
    }
  }

  /**
   * Actualiza el token de acceso de un usuario
   * @param {number} userId - ID del usuario
   * @param {string} accessToken - Nuevo token de acceso
   * @param {string} expiresAt - Fecha de expiración
   * @returns {Promise<AsanaTokenInterface>} Token actualizado
   */
  async updateAccessToken(
    userId: number,
    accessToken: string,
    expiresAt: string
  ): Promise<AsanaTokenInterface> {
    const token = await AsanaToken.query().where('userId', userId).firstOrFail()

    token.accessToken = accessToken
    token.expiresAt = expiresAt
    await token.save()

    return {
      id: token.id,
      userId: token.userId,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: token.expiresAt,
      createdAt: token.createdAt,
      updatedAt: token.updatedAt
    }
  }

  /**
   * Verifica si un token ha expirado
   * @param {string} expiresAt - Fecha de expiración del token
   * @returns {boolean} true si el token ha expirado, false en caso contrario
   */
  isTokenExpired(expiresAt: string): boolean {
    const now = DateTime.now()
    const expirationDate = DateTime.fromISO(expiresAt)
    return now >= expirationDate
  }
}
