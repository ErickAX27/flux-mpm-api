/**
 * Servicio de infraestructura para manejar tokens de Asana.
 * Implementa la lógica para obtener, refrescar y validar tokens de acceso de Asana.
 */
import { AsanaTokenRepository } from '../repositories/asana-token.repository.js'
import type { AsanaTokenServiceInterface } from '../../domain/interfaces/asana-token-service.interface.js'

/**
 * Interfaz para la respuesta de refresh token de Asana
 */
interface AsanaTokenResponse {
  access_token: string
  refresh_token: string
  expires_in: number
}

/**
 * Servicio para manejar tokens de Asana
 */
export class AsanaTokenService implements AsanaTokenServiceInterface {
  /**
   * Constructor del servicio
   * @param tokenRepository - Repositorio para manejar tokens de Asana
   */
  constructor(private readonly tokenRepository: AsanaTokenRepository) {}

  /**
   * Obtiene un token válido para un usuario, refrescándolo si es necesario
   * @param {number} userId - ID del usuario
   * @returns {Promise<string>} Token de acceso válido
   * @throws {Error} Si no se encuentra un token o no se puede refrescar
   */
  async getValidToken(userId: number): Promise<string> {
    const token = await this.tokenRepository.findByUserId(userId)
    if (!token) {
      throw new Error('No se encontró un token de Asana para este usuario')
    }

    // Verificar si el token ha expirado
    const now = new Date()
    const expiresAt = new Date(token.expiresAt)

    if (now >= expiresAt) {
      // El token ha expirado, intentar refrescarlo
      try {
        const refreshedToken = await this.refreshToken(token.refreshToken)
        return refreshedToken.accessToken
      } catch {
        throw new Error(
          'El token de Asana ha expirado y no se pudo refrescar. Por favor, vuelva a autenticarse con Asana'
        )
      }
    }

    return token.accessToken
  }

  /**
   * Refresca un token de acceso usando el refresh token
   * @param {string} refreshToken - Token de refresco
   * @returns {Promise<{accessToken: string, refreshToken: string, expiresAt: Date}>} Nuevos tokens
   * @throws {Error} Si no se puede refrescar el token
   */
  private async refreshToken(refreshToken: string): Promise<{
    accessToken: string
    refreshToken: string
    expiresAt: Date
  }> {
    const clientId = process.env.ASANA_CLIENT_ID
    const clientSecret = process.env.ASANA_CLIENT_SECRET

    if (!clientId || !clientSecret) {
      throw new Error('Configuración de Asana incompleta')
    }

    const response = await fetch('https://app.asana.com/-/oauth_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        // eslint-disable-next-line camelcase
        grant_type: 'refresh_token',
        // eslint-disable-next-line camelcase
        client_id: clientId,
        // eslint-disable-next-line camelcase
        client_secret: clientSecret,
        // eslint-disable-next-line camelcase
        refresh_token: refreshToken
      })
    })

    if (!response.ok) {
      throw new Error('Error al refrescar el token de Asana')
    }

    const data = (await response.json()) as AsanaTokenResponse
    const expiresAt = new Date(Date.now() + data.expires_in * 1000)

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt
    }
  }
}
