import { HttpContext } from '@adonisjs/core/http'
import { CreateGitlabGroupUseCase } from '../../application/create/create-gitlab-group.use-case.js'
import { GitlabGroupRepository } from '../repositories/gitlab-group.repository.js'
import { GitlabTokenRepository } from '../../../gitlab/infrastructure/repositories/gitlab-token.repository.js'
import { CreateGitlabGroupRequest } from '../../domain/interfaces/gitlab-group.interface.js'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la creación de grupos de GitLab
 * Maneja las solicitudes HTTP relacionadas con la creación de grupos
 */
export default class CreateGitlabGroupController {
  private readonly gitlabGroupRepository: GitlabGroupRepository
  private readonly gitlabTokenRepository: GitlabTokenRepository
  private readonly createGitlabGroupUseCase: CreateGitlabGroupUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el caso de uso
   */
  constructor() {
    this.gitlabGroupRepository = new GitlabGroupRepository()
    this.gitlabTokenRepository = new GitlabTokenRepository()
    this.createGitlabGroupUseCase = new CreateGitlabGroupUseCase(
      this.gitlabGroupRepository,
      this.gitlabTokenRepository
    )
  }

  /**
   * Maneja la solicitud de creación de un grupo de GitLab
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el grupo creado o error
   * @swagger
   * /api/v1/gitlab-groups:
   *   post:
   *     tags:
   *       - GitLab Groups
   *     summary: Crear un nuevo grupo de GitLab
   *     description: Crea un nuevo grupo de GitLab. Si no se proporciona gitlabId, se crea automáticamente en GitLab.
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - workspaceId
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nombre del grupo
   *                 example: "Mi Grupo de Desarrollo"
   *               gitlabId:
   *                 type: number
   *                 description: ID del grupo en GitLab (opcional, si no se proporciona se crea automáticamente)
   *                 example: 12345
   *               path:
   *                 type: string
   *                 description: Path del grupo en GitLab (opcional, se genera automáticamente si no se proporciona)
   *                 example: "mi-grupo-desarrollo"
   *               description:
   *                 type: string
   *                 description: Descripción del grupo
   *                 example: "Grupo para proyectos de desarrollo"
   *               visibility:
   *                 type: string
   *                 description: Visibilidad del grupo
   *                 enum: [private, public, internal]
   *                 default: private
   *                 example: "private"
   *               parentGroupId:
   *                 type: number
   *                 description: ID del grupo padre (para crear subgrupos)
   *                 example: 1
   *               workspaceId:
   *                 type: number
   *                 description: ID del workspace
   *                 example: 1
   *     responses:
   *       201:
   *         description: Grupo creado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                   example: 1
   *                 name:
   *                   type: string
   *                   example: "Mi Grupo de Desarrollo"
   *                 gitlabId:
   *                   type: number
   *                   example: 12345
   *                 path:
   *                   type: string
   *                   example: "mi-grupo-desarrollo"
   *                 description:
   *                   type: string
   *                   example: "Grupo para proyectos de desarrollo"
   *                 visibility:
   *                   type: string
   *                   example: "private"
   *                 parentGroupId:
   *                   type: number
   *                   nullable: true
   *                   example: null
   *                 workspaceId:
   *                   type: number
   *                   example: 1
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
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
   *       409:
   *         description: Conflicto - Ya existe un grupo con el mismo nombre
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const data = httpContext.request.all()

      // Validación básica
      if (!data.name || !data.workspaceId) {
        httpContext.response.badRequest({
          error: 'El nombre y workspaceId son requeridos'
        })
        return
      }

      const groupData: CreateGitlabGroupRequest = {
        name: data.name,
        gitlabId: data.gitlabId || null,
        path: data.path,
        description: data.description,
        visibility: data.visibility || 'private',
        parentGroupId: data.parentGroupId || null,
        workspaceId: data.workspaceId
      }

      const group = await this.createGitlabGroupUseCase.execute(groupData, user.id)
      httpContext.response.created(group)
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
