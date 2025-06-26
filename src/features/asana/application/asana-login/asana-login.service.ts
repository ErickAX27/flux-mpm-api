/**
 * Servicio de aplicación para el login OAuth 2.0 con Asana.
 * Implementa la lógica para obtener la URL de autorización y manejar el callback.
 */
import Env from '#start/env'
import axios from 'axios'
import type { AsanaTokenRepositoryInterface } from '../../domain/interfaces/asana-token-repository.interface.js'
import type { AsanaAuthServiceInterface } from '../../domain/interfaces/asana-auth-service.interface.js'
import User from '#models/user'

/**
 *
 */
export class AsanaLoginService implements AsanaAuthServiceInterface {
  private tokenRepository: AsanaTokenRepositoryInterface

  /**
   * Crea una instancia del servicio de login de Asana.
   * @param tokenRepository Implementación del repositorio de tokens de Asana
   */
  constructor(tokenRepository: AsanaTokenRepositoryInterface) {
    this.tokenRepository = tokenRepository
  }

  /**
   * Genera la URL de autorización de Asana para iniciar el flujo OAuth 2.0.
   * @param userId ID del usuario autenticado
   * @returns URL de autorización de Asana
   */
  getAuthorizationUrl(userId: number): string {
    const clientId = Env.get('ASANA_CLIENT_ID')
    const redirectUri = Env.get('ASANA_REDIRECT_URI')

    if (!clientId || !redirectUri) {
      throw new Error('ASANA_CLIENT_ID y ASANA_REDIRECT_URI deben estar configurados')
    }

    const state = Buffer.from(JSON.stringify({ userId })).toString('base64')
    return `https://app.asana.com/-/oauth_authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${state}`
  }

  /**
   * Intercambia el código de autorización por tokens y los almacena encriptados.
   * @param code Código de autorización recibido de Asana
   * @param userId ID del usuario autenticado
   */
  async handleCallback(code: string, userId: number): Promise<void> {
    const clientId = Env.get('ASANA_CLIENT_ID')
    const clientSecret = Env.get('ASANA_CLIENT_SECRET')
    const redirectUri = Env.get('ASANA_REDIRECT_URI')

    if (!clientId || !clientSecret || !redirectUri) {
      throw new Error(
        'ASANA_CLIENT_ID, ASANA_CLIENT_SECRET y ASANA_REDIRECT_URI deben estar configurados'
      )
    }

    const tokenUrl = 'https://app.asana.com/-/oauth_token'

    console.error('Iniciando intercambio de código por token...')
    console.error('Client ID:', clientId)
    console.error('Redirect URI:', redirectUri)
    console.error('Code:', code)

    try {
      // Crear el body de la petición como form data
      const formData = new URLSearchParams()
      formData.append('grant_type', 'authorization_code')
      formData.append('client_id', clientId)
      formData.append('client_secret', clientSecret)
      formData.append('redirect_uri', redirectUri)
      formData.append('code', code)

      console.error('Enviando petición a Asana...')

      const response = await axios.post(tokenUrl, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json'
        }
      })

      console.error('Respuesta de Asana recibida:', response.status)
      console.error('Datos de respuesta:', response.data)

      const {
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_in: expiresIn
      } = response.data

      if (!accessToken) {
        throw new Error('No se recibió accessToken de Asana')
      }

      const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString()

      console.error('Guardando tokens en base de datos...')
      await this.tokenRepository.createOrUpdateForUser(userId, accessToken, refreshToken, expiresAt)
      console.error('Tokens guardados exitosamente')

      // Obtener el GID del usuario autenticado en Asana
      const meResponse = await axios.get('https://app.asana.com/api/1.0/users/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      })
      const userGid = meResponse.data?.data?.gid
      if (userGid) {
        // Guardar el GID en el usuario
        await User.query().where('id', userId).update({ userGid })
        console.error('userGid de Asana guardado exitosamente:', userGid)
      } else {
        console.error('No se pudo obtener el userGid de Asana')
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
          `Error de Asana: ${error.response?.status} - ${JSON.stringify(error.response?.data)}`
        )
      }

      throw error
    }
  }
}
