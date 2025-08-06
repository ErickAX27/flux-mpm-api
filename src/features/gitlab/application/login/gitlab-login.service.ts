/**
 * Servicio de aplicación para el login OAuth 2.0 con GitLab.
 * Implementa la lógica para obtener la URL de autorización y manejar el callback.
 */
import Env from '#start/env'
import axios from 'axios'
import { DateTime } from 'luxon'
import type { GitlabTokenRepositoryInterface } from '../../domain/interfaces/gitlab-token-repository.interface.js'
import type { GitlabAuthServiceInterface } from '../../domain/interfaces/gitlab-auth-service.interface.js'

/**
 *
 */
export class GitlabLoginService implements GitlabAuthServiceInterface {
  private tokenRepository: GitlabTokenRepositoryInterface

  /**
   * Crea una instancia del servicio de login de GitLab.
   * @param tokenRepository Implementación del repositorio de tokens de GitLab
   */
  constructor(tokenRepository: GitlabTokenRepositoryInterface) {
    this.tokenRepository = tokenRepository
  }

  /**
   * Genera la URL de autorización de GitLab para iniciar el flujo OAuth 2.0.
   * @param userId ID del usuario autenticado
   * @returns URL de autorización de GitLab
   */
  getAuthorizationUrl(userId: number): string {
    const clientId = Env.get('GITLAB_APPLICATION_ID')
    const redirectUri = Env.get('GITLAB_REDIRICT_URL')
    if (!clientId || !redirectUri) {
      throw new Error('GITLAB_APPLICATION_ID y GITLAB_REDIRICT_URL deben estar configurados')
    }
    const state = Buffer.from(JSON.stringify({ userId })).toString('base64')
    return `https://gitlab.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${state}&scope=read_user+api`
  }

  /**
   * Intercambia el código de autorización por tokens y los almacena encriptados.
   * @param code Código de autorización recibido de GitLab
   * @param userId ID del usuario autenticado
   */
  async handleCallback(code: string, userId: number): Promise<void> {
    const clientId = Env.get('GITLAB_APPLICATION_ID')
    const clientSecret = Env.get('GITLAB_SECRET')
    const redirectUri = Env.get('GITLAB_REDIRICT_URL')
    if (!clientId || !clientSecret || !redirectUri) {
      throw new Error(
        'GITLAB_APPLICATION_ID, GITLAB_SECRET y GITLAB_REDIRICT_URL deben estar configurados'
      )
    }
    const tokenUrl = 'https://gitlab.com/oauth/token'
    try {
      const formData = new URLSearchParams()
      formData.append('grant_type', 'authorization_code')
      formData.append('client_id', clientId)
      formData.append('client_secret', clientSecret)
      formData.append('redirect_uri', redirectUri)
      formData.append('code', code)
      const response = await axios.post(tokenUrl, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json'
        }
      })
      const {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: expiresIn
      } = response.data
      if (!accessToken) {
        throw new Error('No se recibió accessToken de GitLab')
      }
      const expiresAt = DateTime.now().plus({ seconds: expiresIn }).toISO()
      console.error('Guardando tokens en base de datos...')
      console.error('userId:', userId)
      console.error('accessToken:', accessToken)
      console.error('refreshToken:', refreshToken)
      console.error('expiresAt:', expiresAt)
      await this.tokenRepository.createOrUpdateForUser(userId, accessToken, refreshToken, expiresAt)
      console.error('Tokens guardados exitosamente')

      // Obtener información del usuario autenticado en GitLab
      const meResponse = await axios.get('https://gitlab.com/api/v4/user', {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
      const gitlabUserId = meResponse.data?.id
      if (gitlabUserId) {
        const userModule = await import('#models/user')
        const userModel = userModule.default
        await userModel.query().where('id', userId).update({ gitlabUserId })
        console.error('GitLab User ID guardado:', gitlabUserId)
      }
    } catch (error) {
      console.error('Error en handleCallback:', error)
      if (axios.isAxiosError(error)) {
        console.error('Error de Axios:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          headers: error.response?.headers
        })
        throw new Error(
          `Error de GitLab: ${error.response?.status} - ${JSON.stringify(error.response?.data)}`
        )
      }
      throw error
    }
  }

  /**
   * Refresca el token de acceso de GitLab usando el refresh token.
   * @param userId ID del usuario autenticado
   * @param refreshToken Refresh token de GitLab
   * @returns accessToken actualizado o null si falla
   */
  async refreshToken(userId: number, refreshToken: string): Promise<string | null> {
    const clientId = Env.get('GITLAB_APPLICATION_ID')
    const clientSecret = Env.get('GITLAB_SECRET')
    const tokenUrl = 'https://gitlab.com/oauth/token'
    try {
      if (!clientId || !clientSecret) {
        throw new Error(
          'GITLAB_CLIENT_ID y GITLAB_SECRET deben estar configurados para operacion correcta del servidor'
        )
      }
      const formData = new URLSearchParams()
      formData.append('grant_type', 'refresh_token')
      formData.append('refresh_token', refreshToken)
      formData.append('client_id', clientId!)
      formData.append('client_secret', clientSecret!)
      const response = await axios.post(tokenUrl, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json'
        }
      })
      const {
        access_token: accessToken,
        refresh_token: newRefreshToken,
        expires_in: expiresIn
      } = response.data
      if (!accessToken) {
        return null
      }
      const expiresAt = DateTime.now().plus({ seconds: expiresIn }).toISO()
      console.error('Refrescando tokens en base de datos...')
      console.error('userId:', userId)
      console.error('accessToken:', accessToken)
      console.error('newRefreshToken:', newRefreshToken)
      console.error('expiresAt:', expiresAt)
      await this.tokenRepository.createOrUpdateForUser(
        userId,
        accessToken,
        newRefreshToken || refreshToken,
        expiresAt
      )
      console.error('Tokens refrescados exitosamente')
      return accessToken
    } catch (error) {
      console.error('Error en refreshToken:', error)
      if (axios.isAxiosError(error)) {
        console.error('Error de Axios en refreshToken:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          headers: error.response?.headers
        })
      }
      return null
    }
  }

  /**
   * Genera la URL de autorización de GitLab para iniciar el flujo OAuth 2.0 o refresca el token si ya existe.
   * @param userId ID del usuario autenticado
   * @returns URL de autorización de GitLab o null si el token fue refrescado
   */
  async getAuthorizationUrlOrRefresh(userId: number): Promise<string | null> {
    const token = await this.tokenRepository.findByUserId(userId)
    if (token && token.refreshToken) {
      const refreshed = await this.refreshToken(userId, token.refreshToken)
      if (refreshed) {
        return null // Token refrescado, no es necesario autorizar de nuevo
      }
    }
    return this.getAuthorizationUrl(userId)
  }
}
