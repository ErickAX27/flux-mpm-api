import { HttpContext } from '@adonisjs/core/http'
import { ReadGitlabGroupUseCase } from '../../application/read/read-gitlab-group.use-case.js'
import { GitlabGroupRepository } from '../repositories/gitlab-group.repository.js'

/**
 * Controlador para la lectura de grupos de GitLab
 * Maneja las solicitudes HTTP relacionadas con la obtención de grupos
 */
export default class ReadGitlabGroupController {
  private readonly gitlabGroupRepository: GitlabGroupRepository
  private readonly readGitlabGroupUseCase: ReadGitlabGroupUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.gitlabGroupRepository = new GitlabGroupRepository()
    this.readGitlabGroupUseCase = new ReadGitlabGroupUseCase(this.gitlabGroupRepository)
  }

  /**
   * Maneja la solicitud de obtención de todos los grupos con subgrupos
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con los grupos o error
   * @swagger
   * /api/v1/gitlab-groups/with-subgroups:
   *   get:
   *     tags:
   *       - GitLab Groups
   *     summary: Obtener todos los grupos con subgrupos
   *     description: Obtiene todos los grupos de un workspace con sus subgrupos anidados
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: workspaceId
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del workspace
   *         example: 1
   *     responses:
   *       200:
   *         description: Grupos obtenidos exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: object
   *                 properties:
   *                   id:
   *                     type: number
   *                     example: 1
   *                   name:
   *                     type: string
   *                     example: "Supernova Apps MX"
   *                   gitlabId:
   *                     type: number
   *                     example: 1964398
   *                   path:
   *                     type: string
   *                     example: "supernova-apps-mx"
   *                   description:
   *                     type: string
   *                     example: ""
   *                   visibility:
   *                     type: string
   *                     example: "private"
   *                   parentGroupId:
   *                     type: number
   *                     nullable: true
   *                     example: null
   *                   workspaceId:
   *                     type: number
   *                     example: 1
   *                   subgroups:
   *                     type: array
   *                     items:
   *                       $ref: '#/components/schemas/GitlabGroup'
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
   */
  async handleWithSubgroups(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const workspaceId = httpContext.request.input('workspaceId')

      if (!workspaceId) {
        httpContext.response.badRequest({
          error: 'El workspaceId es requerido'
        })
        return
      }

      const groups = await this.readGitlabGroupUseCase.findAllWithSubgroups(Number(workspaceId))
      httpContext.response.ok(groups)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de obtención de todos los grupos
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con los grupos o error
   * @swagger
   * /api/v1/gitlab-groups:
   *   get:
   *     tags:
   *       - GitLab Groups
   *     summary: Obtener todos los grupos
   *     description: Obtiene todos los grupos con filtros opcionales
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: workspaceId
   *         schema:
   *           type: number
   *         description: ID del workspace
   *         example: 1
   *       - in: query
   *         name: parentGroupId
   *         schema:
   *           type: number
   *         description: ID del grupo padre (para obtener subgrupos)
   *         example: 1
   *     responses:
   *       200:
   *         description: Grupos obtenidos exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/GitlabGroup'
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
   */
  async handleAll(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const workspaceId = httpContext.request.input('workspaceId')
      const parentGroupId = httpContext.request.input('parentGroupId')

      const filters: { workspaceId?: number; parentGroupId?: number | null } = {}
      if (workspaceId) filters.workspaceId = Number(workspaceId)
      if (parentGroupId !== undefined)
        filters.parentGroupId = parentGroupId ? Number(parentGroupId) : null

      const groups = await this.readGitlabGroupUseCase.findAll(filters)
      httpContext.response.ok(groups)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de obtención de un grupo por ID
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el grupo o error
   * @swagger
   * /api/v1/gitlab-groups/{id}:
   *   get:
   *     tags:
   *       - GitLab Groups
   *     summary: Obtener un grupo por ID
   *     description: Obtiene un grupo específico por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del grupo
   *         example: 1
   *     responses:
   *       200:
   *         description: Grupo obtenido exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/GitlabGroup'
   *       404:
   *         description: Grupo no encontrado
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
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handleById(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID del grupo es requerido'
        })
        return
      }

      const group = await this.readGitlabGroupUseCase.findById(Number(id))
      if (!group) {
        httpContext.response.notFound({
          error: 'Grupo no encontrado'
        })
        return
      }

      httpContext.response.ok(group)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
