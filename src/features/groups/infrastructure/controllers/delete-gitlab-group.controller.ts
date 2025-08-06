import { HttpContext } from '@adonisjs/core/http'
import { DeleteGitlabGroupUseCase } from '../../application/delete/delete-gitlab-group.use-case.js'
import { GitlabGroupRepository } from '../repositories/gitlab-group.repository.js'
import { GitlabTokenRepository } from '../../../gitlab/infrastructure/repositories/gitlab-token.repository.js'

/**
 * Controlador para la eliminación de grupos de GitLab
 * Maneja las solicitudes HTTP relacionadas con la eliminación de grupos
 */
export default class DeleteGitlabGroupController {
  private readonly gitlabGroupRepository: GitlabGroupRepository
  private readonly gitlabTokenRepository: GitlabTokenRepository
  private readonly deleteGitlabGroupUseCase: DeleteGitlabGroupUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el caso de uso
   */
  constructor() {
    this.gitlabGroupRepository = new GitlabGroupRepository()
    this.gitlabTokenRepository = new GitlabTokenRepository()
    this.deleteGitlabGroupUseCase = new DeleteGitlabGroupUseCase(
      this.gitlabGroupRepository,
      this.gitlabTokenRepository
    )
  }

  /**
   * Maneja la solicitud de eliminación de un grupo de GitLab
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP de confirmación o error
   * @swagger
   * /api/v1/gitlab-groups/{id}:
   *   delete:
   *     tags:
   *       - GitLab Groups
   *     summary: Eliminar un grupo de GitLab
   *     description: Elimina un grupo de GitLab. Si el grupo existe en GitLab, también se elimina allí. No se puede eliminar un grupo que tiene subgrupos.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del grupo a eliminar
   *         example: 1
   *     responses:
   *       200:
   *         description: Grupo eliminado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Grupo eliminado exitosamente"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       404:
   *         description: Grupo no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       409:
   *         description: Conflicto - No se puede eliminar un grupo con subgrupos
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID del grupo es requerido'
        })
        return
      }

      await this.deleteGitlabGroupUseCase.execute(Number(id), user.id)
      httpContext.response.ok({
        message: 'Grupo eliminado exitosamente'
      })
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
