import { HttpContext } from '@adonisjs/core/http'
import { AsanaSyncUseCase } from '../../application/asana-sync/asana-sync.use-case.js'
import { ProjectRepository } from '../repositories/asana-sync.repository.js'
import { AsanaTokenRepository } from '../../../asana/infrastructure/repositories/asana-token.repository.js'
import { AsanaTokenService } from '../../../asana/infrastructure/services/asana-token.service.js'
import { AsanaProjectService } from '../../../asana/infrastructure/services/asana-project.service.js'
import { AsanaObjectiveService } from '../../../asana/infrastructure/services/asana-objective.service.js'
import { AsanaTaskService } from '../../../asana/infrastructure/services/asana-task.service.js'
import { AsanaWebhookService } from '../../../asana/infrastructure/services/asana-webhook.service.js'
import { AsanaSyncObjectiveRepository } from '../../../objectives/infrastructure/repositories/asana-sync-objective.repository.js'
import { AsanaSyncTaskRepository } from '../../../tasks/infrastructure/repositories/asana-sync-task.repository.js'

/**
 * Controlador para la sincronización de proyectos con Asana
 * Maneja las solicitudes HTTP relacionadas con la sincronización de proyectos y objetivos
 */
export default class AsanaSyncController {
  private readonly projectRepository: ProjectRepository
  private readonly asanaTokenService: AsanaTokenService
  private readonly asanaProjectService: AsanaProjectService
  private readonly asanaObjectiveService: AsanaObjectiveService
  private readonly asanaTaskService: AsanaTaskService
  private readonly asanaWebhookService: AsanaWebhookService
  private readonly objectiveRepository: AsanaSyncObjectiveRepository
  private readonly taskRepository: AsanaSyncTaskRepository
  private readonly asanaSyncUseCase: AsanaSyncUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    const asanaTokenRepository = new AsanaTokenRepository()
    this.asanaTokenService = new AsanaTokenService(asanaTokenRepository)
    this.asanaProjectService = new AsanaProjectService()
    this.asanaObjectiveService = new AsanaObjectiveService()
    this.asanaTaskService = new AsanaTaskService()
    this.asanaWebhookService = new AsanaWebhookService()
    this.objectiveRepository = new AsanaSyncObjectiveRepository()
    this.taskRepository = new AsanaSyncTaskRepository()
    this.asanaSyncUseCase = new AsanaSyncUseCase(
      this.asanaTokenService,
      this.asanaProjectService,
      this.asanaObjectiveService,
      this.asanaTaskService,
      this.asanaWebhookService,
      this.projectRepository,
      this.objectiveRepository,
      this.taskRepository
    )
  }

  /**
   * Maneja la solicitud de sincronización de un proyecto con Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el proyecto sincronizado o error
   * @swagger
   * /api/v1/projects/{projectId}/asana-sync:
   *   post:
   *     tags:
   *       - Projects
   *     summary: Sincronizar proyecto y objetivos con Asana
   *     description: Crea o actualiza un proyecto en Asana junto con todos sus objetivos/epics. Los objetivos se crean como epics en Asana con el formato "CÓDIGO Nombre". Requiere autenticación y un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: projectId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del proyecto a sincronizar con Asana
   *         example: 1
   *     responses:
   *       200:
   *         description: Proyecto y objetivos sincronizados exitosamente con Asana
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
   *                   example: "Proyecto de Desarrollo Web"
   *                 code:
   *                   type: string
   *                   description: Código único del proyecto
   *                   example: "24PDW001001"
   *                 uuid:
   *                   type: string
   *                   description: Token único del proyecto
   *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   *                 photo:
   *                   type: string
   *                   example: "https://ejemplo.com/foto.jpg"
   *                 description:
   *                   type: string
   *                   example: "Proyecto para desarrollar una aplicación web moderna"
   *                 status:
   *                   type: string
   *                   example: "active"
   *                 personId:
   *                   type: number
   *                   example: 1
   *                 userId:
   *                   type: number
   *                   description: ID del usuario que creó el proyecto
   *                   example: 1
   *                 categoryId:
   *                   type: number
   *                   example: 1
   *                 projectGid:
   *                   type: string
   *                   description: GID del proyecto en Asana
   *                   example: "1202463514306541"
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Proyecto no encontrado"
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Token de Asana expirado o no autorizado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El token de Asana ha expirado. Por favor, refresque su sesión de Asana"
   *       404:
   *         description: Proyecto no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Proyecto no encontrado"
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al sincronizar con Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const projectId = Number(httpContext.request.param('projectId'))

      if (!projectId) {
        return httpContext.response.badRequest({ error: 'ID de proyecto inválido' })
      }

      const project = await this.asanaSyncUseCase.execute(projectId, user!.id)
      httpContext.response.ok(project)
    } catch (error) {
      if (error.message.includes('No se encontró un token de Asana')) {
        return httpContext.response.status(403).send({
          error: error.message
        })
      }

      if (error.message.includes('no se pudo refrescar')) {
        return httpContext.response.status(403).send({
          error: error.message
        })
      }

      if (error.message.includes('Proyecto no encontrado')) {
        return httpContext.response.status(404).send({
          error: error.message
        })
      }

      if (error.message.includes('No tiene permisos')) {
        return httpContext.response.status(403).send({
          error: error.message
        })
      }

      if (error.message.includes('no tiene un workspace asignado')) {
        return httpContext.response.status(400).send({
          error: error.message
        })
      }

      console.error('Error en AsanaSyncController:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al sincronizar con Asana'
      })
    }
  }
}
