import { DateTime } from 'luxon'
import type { GitlabTokenRepositoryInterface } from '../interfaces/gitlab-token-repository.interface.js'
import Env from '#start/env'
import axios from 'axios'

/**
 * Servicio base para manejar tokens de GitLab con refresh automático
 */
export class GitlabTokenManagerService {
  /**
   * Constructor del servicio de gestión de tokens de GitLab
   * @param tokenRepository Repositorio de tokens de GitLab
   */
  constructor(private readonly tokenRepository: GitlabTokenRepositoryInterface) {}

  /**
   * Obtiene un token válido, refrescándolo si es necesario
   * @param userId ID del usuario
   * @returns Token válido
   * @throws Error si el usuario no está vinculado con GitLab o si no se puede refrescar el token
   */
  async getValidToken(userId: number): Promise<string> {
    console.error(`[GitlabTokenManager] Buscando token para usuario ${userId}`)

    const token = await this.tokenRepository.findByUserId(userId)

    if (!token) {
      console.error(`[GitlabTokenManager] No se encontró token para usuario ${userId}`)
      throw new Error('Usuario no vinculado con GitLab. Debe autenticarse primero.')
    }

    console.error(`[GitlabTokenManager] Token encontrado para usuario ${userId}`)
    console.error(`[GitlabTokenManager] Token expira en: ${token.expiresAt}`)
    console.error(`[GitlabTokenManager] Tiene refresh token: ${!!token.refreshToken}`)

    // Verificar si el token está expirado
    const expiresAt = DateTime.fromISO(token.expiresAt)
    const now = DateTime.now()

    console.error(`[GitlabTokenManager] Fecha actual: ${now.toISO()}`)
    console.error(`[GitlabTokenManager] Fecha expiración: ${expiresAt.toISO()}`)
    console.error(`[GitlabTokenManager] ¿Está expirado?: ${expiresAt <= now}`)

    if (expiresAt <= now) {
      console.error('[GitlabTokenManager] Token expirado, intentando refrescar...')

      // Token expirado, intentar refrescarlo
      if (token.refreshToken) {
        try {
          console.error('[GitlabTokenManager] Iniciando proceso de refresh...')
          const refreshedToken = await this.refreshToken(userId, token.refreshToken)
          console.error('[GitlabTokenManager] Token refrescado exitosamente')
          return refreshedToken.accessToken
        } catch (error) {
          console.error('[GitlabTokenManager] Error al refrescar token:', error)

          // Verificar si es un error específico de GitLab
          if (axios.isAxiosError(error)) {
            const errorData = error.response?.data
            const errorDescription = errorData?.error_description || errorData?.error || ''

            if (
              errorDescription.includes('invalid_grant') ||
              errorDescription.includes('expired') ||
              errorDescription.includes('revoked')
            ) {
              throw new Error(
                'El refresh token de GitLab ha expirado o es inválido. Debe re-autenticarse con GitLab.'
              )
            }
          }

          throw new Error('Token de GitLab expirado y no se pudo refrescar. Debe re-autenticarse.')
        }
      } else {
        console.error('[GitlabTokenManager] No hay refresh token disponible')
        throw new Error('Token de GitLab expirado y no hay refresh token. Debe re-autenticarse.')
      }
    }

    console.error('[GitlabTokenManager] Token válido, retornando...')
    return token.accessToken
  }

  /**
   * Refresca el token de acceso de GitLab usando el refresh token.
   * @param userId ID del usuario autenticado
   * @param refreshToken Refresh token de GitLab
   * @returns Token actualizado
   * @throws Error si no se puede refrescar el token
   */
  private async refreshToken(
    userId: number,
    refreshToken: string
  ): Promise<{
    accessToken: string
    refreshToken: string
    expiresAt: string
  }> {
    console.error(`[GitlabTokenManager] Iniciando refresh token para usuario ${userId}`)

    const clientId = Env.get('GITLAB_APPLICATION_ID')
    const clientSecret = Env.get('GITLAB_SECRET')
    const tokenUrl = 'https://gitlab.com/oauth/token'

    console.error(`[GitlabTokenManager] Client ID configurado: ${!!clientId}`)
    console.error(`[GitlabTokenManager] Client Secret configurado: ${!!clientSecret}`)

    if (!clientId || !clientSecret) {
      throw new Error('GITLAB_APPLICATION_ID y GITLAB_SECRET deben estar configurados')
    }

    const formData = new URLSearchParams()
    formData.append('grant_type', 'refresh_token')
    formData.append('refresh_token', refreshToken)
    formData.append('client_id', clientId)
    formData.append('client_secret', clientSecret)

    console.error('[GitlabTokenManager] Enviando petición de refresh a GitLab...')

    const response = await axios.post(tokenUrl, formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json'
      }
    })

    console.error('[GitlabTokenManager] Respuesta de GitLab recibida:', response.status)

    const {
      access_token: accessToken,
      refresh_token: newRefreshToken,
      expires_in: expiresIn
    } = response.data

    if (!accessToken) {
      throw new Error('No se recibió accessToken de GitLab al refrescar')
    }

    const expiresAt = DateTime.now().plus({ seconds: expiresIn }).toISO()

    console.error('[GitlabTokenManager] Nuevo token obtenido, guardando en BD...')
    console.error(`[GitlabTokenManager] Nuevo expiresAt: ${expiresAt}`)

    // Actualizar los tokens en la base de datos
    await this.tokenRepository.createOrUpdateForUser(
      userId,
      accessToken,
      newRefreshToken || refreshToken,
      expiresAt
    )

    console.error('[GitlabTokenManager] Token guardado exitosamente en BD')

    return {
      accessToken,
      refreshToken: newRefreshToken || refreshToken,
      expiresAt
    }
  }

  /**
   * Verifica si un usuario tiene un token válido de GitLab
   * @param userId ID del usuario
   * @returns true si tiene token válido, false en caso contrario
   */
  async hasValidToken(userId: number): Promise<boolean> {
    try {
      await this.getValidToken(userId)
      return true
    } catch {
      return false
    }
  }
}
