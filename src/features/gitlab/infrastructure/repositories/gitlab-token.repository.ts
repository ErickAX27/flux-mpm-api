/**
 * Repositorio para manejar el almacenamiento seguro de tokens de GitLab.
 * Los tokens se guardan encriptados en la base de datos.
 */
import { DateTime } from 'luxon'
import GitlabToken from '#models/gitlab_token'
import type {
  GitlabTokenData,
  GitlabTokenRepositoryInterface
} from '../../domain/interfaces/gitlab-token-repository.interface.ts'

/**
 * Implementación del repositorio de tokens de GitLab.
 * Los tokens se guardan encriptados en la base de datos.
 */
export class GitlabTokenRepository implements GitlabTokenRepositoryInterface {
  /**
   * Busca el token por el ID de usuario
   * @param userId ID del usuario
   * @returns Token encontrado o null
   */
  async findByUserId(userId: number): Promise<GitlabTokenData | null> {
    const token = await GitlabToken.query().where('userId', userId).first()
    if (!token) {
      return null
    }
    return {
      id: token.id,
      userId: token.userId,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: token.expiresAt.toISO() ?? '',
      createdAt: token.createdAt.toISO() ?? '',
      updatedAt: token.updatedAt.toISO() ?? ''
    }
  }

  /**
   * Crea un nuevo token
   * @param token Datos del token
   * @returns Token creado
   */
  async create(
    token: Omit<GitlabTokenData, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<GitlabTokenData> {
    const newToken = await GitlabToken.create({
      userId: token.userId,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: DateTime.fromISO(token.expiresAt)
    })
    return {
      id: newToken.id,
      userId: newToken.userId,
      accessToken: newToken.accessToken,
      refreshToken: newToken.refreshToken,
      expiresAt: newToken.expiresAt.toISO() ?? '',
      createdAt: newToken.createdAt.toISO() ?? '',
      updatedAt: newToken.updatedAt.toISO() ?? ''
    }
  }

  /**
   * Crea o actualiza el token para un usuario
   * @param userId ID del usuario
   * @param accessToken Token de acceso
   * @param refreshToken Token de refresco
   * @param expiresAt Fecha de expiración
   * @returns Token actualizado o creado
   */
  async createOrUpdateForUser(
    userId: number,
    accessToken: string,
    refreshToken: string,
    expiresAt: string
  ): Promise<GitlabTokenData> {
    const existingToken = await GitlabToken.query().where('userId', userId).first()
    if (existingToken) {
      existingToken.accessToken = accessToken
      existingToken.refreshToken = refreshToken
      existingToken.expiresAt = DateTime.fromISO(expiresAt)
      await existingToken.save()
      return {
        id: existingToken.id,
        userId: existingToken.userId,
        accessToken: existingToken.accessToken,
        refreshToken: existingToken.refreshToken,
        expiresAt: existingToken.expiresAt.toISO() ?? '',
        createdAt: existingToken.createdAt.toISO() ?? '',
        updatedAt: existingToken.updatedAt.toISO() ?? ''
      }
    } else {
      const newToken = await GitlabToken.create({
        userId,
        accessToken,
        refreshToken,
        expiresAt: DateTime.fromISO(expiresAt)
      })
      return {
        id: newToken.id,
        userId: newToken.userId,
        accessToken: newToken.accessToken,
        refreshToken: newToken.refreshToken,
        expiresAt: newToken.expiresAt.toISO() ?? '',
        createdAt: newToken.createdAt.toISO() ?? '',
        updatedAt: newToken.updatedAt.toISO() ?? ''
      }
    }
  }

  /**
   * Actualiza el token de acceso
   * @param userId ID del usuario
   * @param accessToken Token de acceso
   * @param expiresAt Fecha de expiración
   * @returns Token actualizado
   */
  async updateAccessToken(
    userId: number,
    accessToken: string,
    expiresAt: string
  ): Promise<GitlabTokenData> {
    const token = await GitlabToken.query().where('userId', userId).firstOrFail()
    token.accessToken = accessToken
    token.expiresAt = DateTime.fromISO(expiresAt)
    await token.save()
    return {
      id: token.id,
      userId: token.userId,
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      expiresAt: token.expiresAt.toISO() ?? '',
      createdAt: token.createdAt.toISO() ?? '',
      updatedAt: token.updatedAt.toISO() ?? ''
    }
  }

  /**
   * Verifica si el token está expirado
   * @param expiresAt Fecha de expiración
   * @returns true si está expirado, false si no
   */
  isTokenExpired(expiresAt: string): boolean {
    const now = DateTime.now()
    const expirationDate = DateTime.fromISO(expiresAt)
    return now >= expirationDate
  }
}
