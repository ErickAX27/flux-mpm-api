/**
 * Controlador para vincular un developer local con su cuenta de GitLab usando el email (gitlabId).
 * @swagger
 * tags:
 *   name: GitLabLinkDeveloper
 *   description: Endpoints para vinculación de developer con GitLab
 */
import { HttpContext } from '@adonisjs/core/http'
import { LinkDeveloperWithGitlabService } from '../../application/link-developer-with-gitlab/link-developer-with-gitlab.service.js'
import { GitlabTokenRepository } from '../repositories/gitlab-token.repository.js'

/**
 * Controlador para vincular developers con GitLab
 */
export default class LinkDeveloperWithGitlabController {
  private linkDeveloperWithGitlabService = new LinkDeveloperWithGitlabService(
    new GitlabTokenRepository()
  )

  /**
   * Vincula un developer local con su cuenta de GitLab usando el email (gitlabId).
   * @param {HttpContext} httpContext Contexto HTTP de AdonisJS
   * @returns {Promise<void>} Developer vinculado o error
   * @swagger
   * /api/v1/gitlab/link-developer/{developerId}:
   *   post:
   *     summary: Vincula un developer local con su cuenta de GitLab
   *     tags: [GitLabLinkDeveloper]
   *     parameters:
   *       - in: path
   *         name: developerId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del developer local
   *     responses:
   *       200:
   *         description: Developer vinculado correctamente
   *       404:
   *         description: No se encontró el usuario de GitLab o el developer
   *       500:
   *         description: Error interno
   */
  public async handle({ params, auth, response }: HttpContext): Promise<void> {
    try {
      const developerId = Number(params.developerId)
      const user = await auth.authenticate()
      const userId = user.id
      if (!developerId || !userId) {
        return response
          .status(400)
          .json({ error: 'Parámetros requeridos: developerId y usuario autenticado' })
      }
      const result = await this.linkDeveloperWithGitlabService.execute(userId, developerId)
      if (!result) {
        return response
          .status(404)
          .json({ error: 'No se encontró el usuario de GitLab para el developer' })
      }
      return response.ok(result)
    } catch (error) {
      if (error.message.includes('no vinculado') || error.message.includes('token')) {
        return response.status(403).json({ error: error.message })
      }
      if (error.message.includes('no encontrado')) {
        return response.status(404).json({ error: error.message })
      }
      return response.status(500).json({ error: error.message })
    }
  }
}
