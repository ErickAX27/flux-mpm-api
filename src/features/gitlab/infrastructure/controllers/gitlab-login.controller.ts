/**
 * Controlador para el flujo de autenticación OAuth 2.0 con GitLab.
 * @swagger
 * tags:
 *   name: GitLab
 *   description: Endpoints para autenticación con GitLab
 */
import { HttpContext } from '@adonisjs/core/http'
import { GitlabLoginService } from '../../application/login/gitlab-login.service.js'
import { GitlabTokenRepository } from '../repositories/gitlab-token.repository.js'
import Env from '#start/env'

/**
 *
 */
export default class GitlabLoginController {
  private gitlabLoginService = new GitlabLoginService(new GitlabTokenRepository())

  /**
   * Redirige al usuario a la página de autorización de GitLab.
   * @param {HttpContext} root0 Contexto HTTP de AdonisJS
   * @param {object} root0.params Parámetros de la ruta
   * @param {object} root0.response Respuesta HTTP
   * @returns {Promise<void>} Redirección a la URL de autorización de GitLab
   * @swagger
   * /api/v1/gitlab/auth/{{userId}}:
   *   get:
   *     summary: Redirige a GitLab para autenticación OAuth
   *     tags: [GitLab]
   *     parameters:
   *       - in: path
   *         name: userId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del usuario
   *     responses:
   *       302:
   *         description: Redirección a GitLab
   */
  public async redirect({ params, response }: HttpContext): Promise<void> {
    const userId = Number(params.userId)
    if (!userId) {
      return response.badRequest({ error: 'userId es requerido' })
    }
    const url = await this.gitlabLoginService.getAuthorizationUrlOrRefresh(userId)
    if (!url) {
      // Token refrescado exitosamente, redirigir al frontend
      const redirectUrl = Env.get('GITLAB_OAUTH_REDIRECT_URL')
      if (!redirectUrl) {
        return response.ok({
          message:
            'Token de GitLab refrescado correctamente, pero no se definió la URL de redirección.'
        })
      }
      return response.redirect(redirectUrl)
    }
    return response.redirect(url)
  }

  /**
   * Callback de GitLab para recibir el código de autorización y guardar el token.
   * @param {HttpContext} root0 Contexto HTTP de AdonisJS
   * @param {object} root0.request Objeto de la petición HTTP
   * @param {object} root0.response Objeto de la respuesta HTTP
   * @returns {Promise<void>} Redirección o respuesta según el resultado del callback
   * @swagger
   * /api/v1/gitlab/callback:
   *   get:
   *     summary: Callback de GitLab para guardar el token
   *     tags: [GitLab]
   *     parameters:
   *       - in: query
   *         name: code
   *         schema:
   *           type: string
   *         required: true
   *         description: Código de autorización de GitLab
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
      const errorUrl = Env.get('GITLAB_OAUTH_ERROR_REDIRECT_URL')
      if (errorUrl) {
        return response.redirect(`${errorUrl}?error=missing_params`)
      }
      return response.badRequest({ error: 'Faltan parámetros' })
    }
    let userId: number
    try {
      userId = JSON.parse(Buffer.from(state, 'base64').toString()).userId
    } catch {
      const errorUrl = Env.get('GITLAB_OAUTH_ERROR_REDIRECT_URL')
      if (errorUrl) {
        return response.redirect(`${errorUrl}?error=invalid_state`)
      }
      return response.badRequest({ error: 'State inválido' })
    }
    try {
      await this.gitlabLoginService.handleCallback(code, userId)
      // Redirigir al frontend tras guardar el token
      const redirectUrl = Env.get('GITLAB_OAUTH_REDIRECT_URL')
      if (!redirectUrl) {
        return response.ok({
          message:
            'Token de GitLab guardado correctamente, pero no se definió la URL de redirección.'
        })
      }
      return response.redirect(redirectUrl)
    } catch (error) {
      const errorUrl = Env.get('GITLAB_OAUTH_ERROR_REDIRECT_URL')
      if (errorUrl) {
        const msg = encodeURIComponent(error.message || 'unknown_error')
        return response.redirect(`${errorUrl}?error=${msg}`)
      }
      return response.badRequest({
        error: 'Error al guardar el token de GitLab',
        details: error.message
      })
    }
  }
}
