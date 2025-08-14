/**
 * Controlador para obtener los grupos del usuario autenticado en GitLab.
 * @swagger
 * tags:
 *   name: GitLab
 *   description: Endpoints para grupos de GitLab
 */
import { HttpContext } from '@adonisjs/core/http'
import { GetUserGroupsService } from '../../application/get-user-groups/get-user-groups.service.js'
import { GitlabTokenRepository } from '../repositories/gitlab-token.repository.js'

/**
 * Controlador para obtener grupos de usuario en GitLab
 */
export default class GetUserGroupsController {
  private getUserGroupsService = new GetUserGroupsService(new GitlabTokenRepository())

  /**
   * Obtiene los grupos a los que pertenece el usuario autenticado en GitLab.
   * @param {HttpContext} httpContext Contexto HTTP de AdonisJS
   * @returns {Promise<void>} Lista de grupos
   * @swagger
   * /api/v1/gitlab/groups/{userId}:
   *   get:
   *     summary: Obtiene los grupos del usuario autenticado en GitLab
   *     tags: [GitLab]
   *     parameters:
   *       - in: path
   *         name: userId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del usuario local
   *     responses:
   *       200:
   *         description: Lista de grupos obtenida correctamente
   *       404:
   *         description: No se encontró el token de GitLab
   *       500:
   *         description: Error interno
   */
  public async handle({ params, response }: HttpContext): Promise<void> {
    try {
      const userId = Number(params.userId)
      const groups = await this.getUserGroupsService.execute(userId)
      // Importar el modelo correctamente y usar camelCase
      const { default: gitlabGroup } = await import('../../../../../app/models/gitlab_group.js')
      // Obtener los gitlabId ya registrados
      const registeredGroups = await gitlabGroup.query().select('gitlabId')
      const registeredIds = registeredGroups.map((g: { gitlabId: number }) => g.gitlabId)
      // Filtrar los grupos que NO estén registrados
      const filteredGroups = groups.filter(
        (group: { id: number }) => !registeredIds.includes(group.id)
      )
      return response.ok({ groups: filteredGroups })
    } catch (error) {
      if (error.message.includes('no vinculado') || error.message.includes('token')) {
        return response.status(403).json({ error: error.message })
      }
      return response.status(500).json({ error: error.message })
    }
  }
}
