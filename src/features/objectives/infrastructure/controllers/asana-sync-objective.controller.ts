import { HttpContext } from '@adonisjs/core/http'
import { AsanaSyncObjectiveUseCase } from '../../application/asana-sync/asana-sync-objective.use-case.js'
import { AsanaSyncObjectiveRepository } from '../repositories/asana-sync-objective.repository.js'
import { AsanaTokenRepository } from '../../../asana/infrastructure/repositories/asana-token.repository.js'
import { AsanaTokenService } from '../../../asana/infrastructure/services/asana-token.service.js'
import { AsanaObjectiveService } from '../../../asana/infrastructure/services/asana-objective.service.js'
import { AsanaTaskService } from '../../../asana/infrastructure/services/asana-task.service.js'
import { ProjectRepository } from '../../../projects/infrastructure/repositories/asana-sync.repository.js'
import { AsanaSyncTaskRepository } from '../../../tasks/infrastructure/repositories/asana-sync-task.repository.js'
import { DeveloperRepository } from '../../../developers/infrastructure/repositories/read-developer.repository.js'

/**
 * Controlador para la sincronización de objetivos con Asana
 * Maneja las solicitudes HTTP relacionadas con la sincronización de objetivos
 */
export default class AsanaSyncObjectiveController {
  private readonly projectRepository: ProjectRepository
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaTokenService: AsanaTokenService
  private readonly asanaObjectiveService: AsanaObjectiveService
  private readonly asanaTaskService: AsanaTaskService
  private readonly objectiveRepository: AsanaSyncObjectiveRepository
  private readonly taskRepository: AsanaSyncTaskRepository
  private readonly asanaSyncObjectiveUseCase: AsanaSyncObjectiveUseCase
  private readonly developerRepository: DeveloperRepository

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    this.asanaTokenRepository = new AsanaTokenRepository()
    this.asanaTokenService = new AsanaTokenService(this.asanaTokenRepository)
    this.asanaObjectiveService = new AsanaObjectiveService()
    this.asanaTaskService = new AsanaTaskService()
    this.objectiveRepository = new AsanaSyncObjectiveRepository()
    this.taskRepository = new AsanaSyncTaskRepository()
    this.developerRepository = new DeveloperRepository()
    this.asanaSyncObjectiveUseCase = new AsanaSyncObjectiveUseCase(
      this.asanaTokenService,
      this.asanaObjectiveService,
      this.asanaTaskService,
      this.projectRepository,
      this.objectiveRepository,
      this.taskRepository,
      this.developerRepository
    )
  }

  /**
   * Maneja la solicitud de sincronización de objetivos de un proyecto con Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el resultado de la sincronización
   * @swagger
   * /api/v1/objectives/{projectId}/asana-sync:
   *   post:
   *     tags:
   *       - Objectives
   *       - Asana
   *     summary: Sincronizar objetivos de un proyecto con Asana
   *     description: Crea o actualiza los objetivos de un proyecto como epics en Asana. El proyecto debe estar previamente sincronizado con Asana. Los objetivos se crean con el formato "CÓDIGO Nombre". Requiere autenticación y un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: projectId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del proyecto cuyos objetivos se van a sincronizar con Asana
   *         example: 1
   *     responses:
   *       200:
   *         description: Objetivos sincronizados exitosamente con Asana
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Objetivos sincronizados exitosamente con Asana"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El proyecto debe estar sincronizado con Asana antes de sincronizar sus objetivos"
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
   *                   example: "Error al sincronizar objetivos con Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const projectId = Number(httpContext.request.param('projectId'))

      if (!projectId) {
        return httpContext.response.badRequest({ error: 'ID de proyecto inválido' })
      }

      await this.asanaSyncObjectiveUseCase.execute(projectId, user!.id)
      httpContext.response.ok({ message: 'Objetivos sincronizados exitosamente con Asana' })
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

      if (error.message.includes('debe estar sincronizado con Asana')) {
        return httpContext.response.status(400).send({
          error: error.message
        })
      }

      console.error('Error en AsanaSyncObjectiveController:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al sincronizar objetivos con Asana'
      })
    }
  }
}
