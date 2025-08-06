import { HttpContext } from '@adonisjs/core/http'
import { UpdateGitlabGroupUseCase } from '../../application/update/update-gitlab-group.use-case.js'
import { GitlabGroupRepository } from '../repositories/gitlab-group.repository.js'
import { GitlabTokenRepository } from '../../../gitlab/infrastructure/repositories/gitlab-token.repository.js'
import { UpdateGitlabGroupRequest } from '../../domain/interfaces/gitlab-group.interface.js'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la actualización de grupos de GitLab
 * Maneja las solicitudes HTTP relacionadas con la actualización de grupos
 */
export default class UpdateGitlabGroupController {
  private readonly gitlabGroupRepository: GitlabGroupRepository
  private readonly gitlabTokenRepository: GitlabTokenRepository
  private readonly updateGitlabGroupUseCase: UpdateGitlabGroupUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el caso de uso
   */
  constructor() {
    this.gitlabGroupRepository = new GitlabGroupRepository()
    this.gitlabTokenRepository = new GitlabTokenRepository()
    this.updateGitlabGroupUseCase = new UpdateGitlabGroupUseCase(
      this.gitlabGroupRepository,
      this.gitlabTokenRepository
    )
  }

  /**
   * Maneja la solicitud de actualización de un grupo de GitLab
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el grupo actualizado o error
   * @swagger
   * /api/v1/gitlab-groups/{id}:
   *   put:
   *     tags:
   *       - GitLab Groups
   *     summary: Actualizar un grupo de GitLab
   *     description: Actualiza un grupo de GitLab existente. Si el grupo existe en GitLab, también se actualiza allí.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del grupo a actualizar
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nuevo nombre del grupo
   *                 example: "Mi Grupo Actualizado"
   *               path:
   *                 type: string
   *                 description: Nuevo path del grupo
   *                 example: "mi-grupo-actualizado"
   *               description:
   *                 type: string
   *                 description: Nueva descripción del grupo
   *                 example: "Descripción actualizada del grupo"
   *               visibility:
   *                 type: string
   *                 description: Nueva visibilidad del grupo
   *                 enum: [private, public, internal]
   *                 example: "private"
   *     responses:
   *       200:
   *         description: Grupo actualizado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/GitlabGroup'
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
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')
      const data = httpContext.request.all()

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID del grupo es requerido'
        })
        return
      }

      const updateData: UpdateGitlabGroupRequest = {}
      if (data.name !== undefined) updateData.name = data.name
      if (data.path !== undefined) updateData.path = data.path
      if (data.description !== undefined) updateData.description = data.description
      if (data.visibility !== undefined) updateData.visibility = data.visibility

      // Verificar que al menos un campo se va a actualizar
      if (Object.keys(updateData).length === 0) {
        httpContext.response.badRequest({
          error: 'Al menos un campo debe ser proporcionado para actualizar'
        })
        return
      }

      const group = await this.updateGitlabGroupUseCase.execute(Number(id), updateData, user.id)
      httpContext.response.ok(group)
    } catch (error) {
      if (error instanceof errors.E_VALIDATION_ERROR) {
        httpContext.response.status(422).send({
          status: 422,
          code: 'VALIDATION_ERROR',
          message: 'Entidad no procesable',
          errors: error.messages
        })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
