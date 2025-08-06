import { HttpContext } from '@adonisjs/core/http'
import { GetGroupRepositoriesService } from '../../application/get-group-repositories/get-group-repositories.service.js'
import { GitlabTokenRepository } from '../repositories/gitlab-token.repository.js'

/**
 * Controlador para obtener repositorios de grupos de GitLab
 * Maneja las solicitudes HTTP relacionadas con la obtención de repositorios no registrados
 */
export default class GetGroupRepositoriesController {
  private readonly gitlabTokenRepository: GitlabTokenRepository
  private readonly getGroupRepositoriesService: GetGroupRepositoriesService

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el servicio
   */
  constructor() {
    this.gitlabTokenRepository = new GitlabTokenRepository()
    this.getGroupRepositoriesService = new GetGroupRepositoriesService(this.gitlabTokenRepository)
  }

  /**
   * Maneja la solicitud de obtención de repositorios no registrados de un grupo
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/gitlab/groups/{gitlabGroupId}/repositories:
   *   get:
   *     tags:
   *       - GitLab
   *     summary: Obtener repositorios no registrados de un grupo
   *     description: Obtiene los repositorios de un grupo específico en GitLab que no estén registrados en el sistema local
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: gitlabGroupId
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del grupo en GitLab
   *         example: 12345
   *     responses:
   *       200:
   *         description: Repositorios obtenidos exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: object
   *                 properties:
   *                   id:
   *                     type: number
   *                     example: 67890
   *                   name:
   *                     type: string
   *                     example: "mi-repositorio"
   *                   path:
   *                     type: string
   *                     example: "mi-repositorio"
   *                   description:
   *                     type: string
   *                     example: "Descripción del repositorio"
   *                   visibility:
   *                     type: string
   *                     example: "private"
   *                   web_url:
   *                     type: string
   *                     example: "https://gitlab.com/grupo/mi-repositorio"
   *                   ssh_url_to_repo:
   *                     type: string
   *                     example: "git@gitlab.com:grupo/mi-repositorio.git"
   *                   http_url_to_repo:
   *                     type: string
   *                     example: "https://gitlab.com/grupo/mi-repositorio.git"
   *                   created_at:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-01-15T10:30:00Z"
   *                   last_activity_at:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-01-20T15:45:00Z"
   *       403:
   *         description: Usuario no vinculado con GitLab
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const gitlabGroupId = httpContext.request.param('gitlabGroupId')

      if (!gitlabGroupId) {
        httpContext.response.badRequest({
          error: 'El gitlabGroupId es requerido'
        })
        return
      }

      const repositories = await this.getGroupRepositoriesService.execute(
        user.id,
        Number(gitlabGroupId)
      )
      httpContext.response.ok(repositories)
    } catch (error) {
      if (error.message.includes('no vinculado') || error.message.includes('token')) {
        httpContext.response.forbidden({
          error: error.message
        })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }

  /**
   * Maneja la solicitud de obtención de detalles de un repositorio específico
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/gitlab/repositories/{gitlabProjectId}:
   *   get:
   *     tags:
   *       - GitLab
   *     summary: Obtener detalles de un repositorio específico
   *     description: Obtiene información detallada de un repositorio específico en GitLab
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: gitlabProjectId
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del proyecto en GitLab
   *         example: 67890
   *     responses:
   *       200:
   *         description: Detalles del repositorio obtenidos exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                   example: 67890
   *                 name:
   *                   type: string
   *                   example: "mi-repositorio"
   *                 path:
   *                   type: string
   *                   example: "mi-repositorio"
   *                 description:
   *                   type: string
   *                   example: "Descripción del repositorio"
   *                 visibility:
   *                   type: string
   *                   example: "private"
   *                 web_url:
   *                   type: string
   *                   example: "https://gitlab.com/grupo/mi-repositorio"
   *                 ssh_url_to_repo:
   *                   type: string
   *                   example: "git@gitlab.com:grupo/mi-repositorio.git"
   *                 http_url_to_repo:
   *                   type: string
   *                   example: "https://gitlab.com/grupo/mi-repositorio.git"
   *                 created_at:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-01-15T10:30:00Z"
   *                 last_activity_at:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-01-20T15:45:00Z"
   *                 namespace:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: number
   *                       example: 12345
   *                     name:
   *                       type: string
   *                       example: "Grupo"
   *                     path:
   *                       type: string
   *                       example: "grupo"
   *                 default_branch:
   *                   type: string
   *                   example: "main"
   *                 topics:
   *                   type: array
   *                   items:
   *                     type: string
   *                   example: ["javascript", "react"]
   *                 star_count:
   *                   type: number
   *                   example: 5
   *                 forks_count:
   *                   type: number
   *                   example: 2
   *       404:
   *         description: Repositorio no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Usuario no vinculado con GitLab
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async getRepositoryDetails(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const gitlabProjectId = httpContext.request.param('gitlabProjectId')

      if (!gitlabProjectId) {
        httpContext.response.badRequest({
          error: 'El gitlabProjectId es requerido'
        })
        return
      }

      const repository = await this.getGroupRepositoriesService.getRepositoryDetails(
        user.id,
        Number(gitlabProjectId)
      )

      if (!repository) {
        httpContext.response.notFound({
          error: 'Repositorio no encontrado'
        })
        return
      }

      httpContext.response.ok(repository)
    } catch (error) {
      if (error.message.includes('no vinculado') || error.message.includes('token')) {
        httpContext.response.forbidden({
          error: error.message
        })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
