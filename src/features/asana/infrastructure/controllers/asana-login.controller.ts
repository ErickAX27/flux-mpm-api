/**
 * Controlador para el flujo de autenticación OAuth 2.0 con Asana.
 * @swagger
 * tags:
 *   name: Asana
 *   description: Endpoints para autenticación con Asana
 */
import { HttpContext } from '@adonisjs/core/http'
import { AsanaLoginService } from '../../application/asana-login/asana-login.service.js'
import { AsanaTokenRepository } from '../repositories/asana-token.repository.js'
import Env from '#start/env'

/**
 *
 */
export default class AsanaLoginController {
  private asanaLoginService = new AsanaLoginService(new AsanaTokenRepository())

  /**
   * Redirige al usuario a la página de autorización de Asana.
   * @param {HttpContext} root0 Contexto HTTP de AdonisJS
   * @param {object} root0.params Parámetros de la ruta
   * @param {object} root0.response Respuesta HTTP
   * @returns {Promise<void>} Redirección a la URL de autorización de Asana
   * @swagger
   * /api/v1/asana/auth/{{userId}}:
   *   get:
   *     summary: Redirige a Asana para autenticación OAuth
   *     tags: [Asana]
   *     parameters:
   *       - in: path
   *         name: userId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del usuario
   *     responses:
   *       302:
   *         description: Redirección a Asana
   */
  public async redirect({ params, response }: HttpContext): Promise<void> {
    const userId = Number(params.userId)
    if (!userId) {
      return response.badRequest({ error: 'userId es requerido' })
    }
    const url = this.asanaLoginService.getAuthorizationUrl(userId)
    return response.redirect(url)
  }

  /**
   * Callback de Asana para recibir el código de autorización y guardar el token.
   * @param {HttpContext} root0 Contexto HTTP de AdonisJS
   * @param {object} root0.request Objeto de la petición HTTP
   * @param {object} root0.response Objeto de la respuesta HTTP
   * @returns {Promise<void>} Redirección o respuesta según el resultado del callback
   * @swagger
   * /api/v1/asana/callback:
   *   get:
   *     summary: Callback de Asana para guardar el token
   *     tags: [Asana]
   *     parameters:
   *       - in: query
   *         name: code
   *         schema:
   *           type: string
   *         required: true
   *         description: Código de autorización de Asana
   *       - in: query
   *         name: state
   *         schema:
   *           type: string
   *         required: true
   *         description: Parámetro state con información del usuario
   *     responses:
   *       200:
   *         description: Token guardado correctamente
   *       400:
   *         description: Error en la autenticación
   */
  public async callback({ request, response }: HttpContext): Promise<void> {
    const code = request.input('code')
    const state = request.input('state')
    if (!code || !state) {
      const errorUrl = Env.get('ASANA_OAUTH_ERROR_REDIRECT_URL')
      if (errorUrl) {
        return response.redirect(`${errorUrl}?error=missing_params`)
      }
      return response.badRequest({ error: 'Faltan parámetros' })
    }
    let userId: number
    try {
      userId = JSON.parse(Buffer.from(state, 'base64').toString()).userId
    } catch {
      const errorUrl = Env.get('ASANA_OAUTH_ERROR_REDIRECT_URL')
      if (errorUrl) {
        return response.redirect(`${errorUrl}?error=invalid_state`)
      }
      return response.badRequest({ error: 'State inválido' })
    }
    try {
      await this.asanaLoginService.handleCallback(code, userId)
      // Redirigir al frontend tras guardar el token
      const redirectUrl = Env.get('ASANA_OAUTH_REDIRECT_URL')
      if (!redirectUrl) {
        return response.ok({
          message:
            'Token de Asana guardado correctamente, pero no se definió la URL de redirección.'
        })
      }
      return response.redirect(redirectUrl)
    } catch (error) {
      const errorUrl = Env.get('ASANA_OAUTH_ERROR_REDIRECT_URL')
      if (errorUrl) {
        // Pasar el mensaje de error como query param (codificado)
        const msg = encodeURIComponent(error.message || 'unknown_error')
        return response.redirect(`${errorUrl}?error=${msg}`)
      }
      return response.badRequest({
        error: 'Error al guardar el token de Asana',
        details: error.message
      })
    }
  }
}
