import { HttpContext } from '@adonisjs/core/http'
import { AsanaSyncTaskUseCase } from '../../application/asana-sync/asana-sync-task.use-case.js'
import { AsanaSyncTaskRepository } from '../repositories/asana-sync-task.repository.js'
import { AsanaTokenRepository } from '../../../asana/infrastructure/repositories/asana-token.repository.js'
import { AsanaTokenService } from '../../../asana/infrastructure/services/asana-token.service.js'
import { AsanaTaskService } from '../../../asana/infrastructure/services/asana-task.service.js'
import { AsanaSyncObjectiveRepository } from '../../../objectives/infrastructure/repositories/asana-sync-objective.repository.js'
import { ProjectRepository } from '../../../projects/infrastructure/repositories/read-project.repository.js'

/**
 * Controlador para la sincronización de tareas con Asana
 * Maneja las solicitudes HTTP relacionadas con la sincronización de tareas
 */
export default class AsanaSyncTaskController {
  private readonly projectRepository: ProjectRepository
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaTokenService: AsanaTokenService
  private readonly asanaTaskService: AsanaTaskService
  private readonly objectiveRepository: AsanaSyncObjectiveRepository
  private readonly taskRepository: AsanaSyncTaskRepository
  private readonly asanaSyncTaskUseCase: AsanaSyncTaskUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    this.asanaTokenRepository = new AsanaTokenRepository()
    this.asanaTokenService = new AsanaTokenService(this.asanaTokenRepository)
    this.asanaTaskService = new AsanaTaskService()
    this.objectiveRepository = new AsanaSyncObjectiveRepository()
    this.taskRepository = new AsanaSyncTaskRepository()
    this.asanaSyncTaskUseCase = new AsanaSyncTaskUseCase(
      this.asanaTokenService,
      this.asanaTaskService,
      this.projectRepository,
      this.objectiveRepository,
      this.taskRepository
    )
  }

  /**
   * Maneja la solicitud de sincronización de tareas con Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP confirmando la sincronización
   * @swagger
   * /tasks/{objectiveId}/asana-sync:
   *   post:
   *     tags:
   *       - Tasks
   *       - Asana
   *     summary: Sincronizar tareas de un objetivo con Asana
   *     description: Sincroniza todas las tareas de un objetivo específico con Asana, creándolas como subtareas del epic del objetivo
   *     parameters:
   *       - name: objectiveId
   *         in: path
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del objetivo cuyas tareas se van a sincronizar
   *     responses:
   *       200:
   *         description: Tareas sincronizadas exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Tareas sincronizadas exitosamente"
   *                 objectiveId:
   *                   type: integer
   *                   example: 1
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El objetivo debe estar sincronizado con Asana antes de sincronizar sus tareas"
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Token de Asana no encontrado o expirado"
   *       403:
   *         description: Sin permisos
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "No tiene permisos para sincronizar este objetivo"
   *       404:
   *         description: Objetivo no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Objetivo no encontrado"
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al sincronizar tareas con Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const objectiveId = httpContext.request.param('objectiveId')

      if (!objectiveId) {
        return httpContext.response.status(400).send({
          error: 'ID del objetivo es requerido'
        })
      }

      await this.asanaSyncTaskUseCase.execute(Number.parseInt(objectiveId), user.id)

      httpContext.response.ok({
        message: 'Tareas sincronizadas exitosamente',
        objectiveId: Number.parseInt(objectiveId)
      })
    } catch (error) {
      console.error('Error al sincronizar tareas con Asana:', error)

      if (error instanceof Error) {
        const errorMessage = error.message

        if (errorMessage.includes('Token de Asana no encontrado')) {
          return httpContext.response.status(401).send({
            error: 'Token de Asana no encontrado o expirado'
          })
        }

        if (errorMessage.includes('No tiene permisos')) {
          return httpContext.response.status(403).send({
            error: errorMessage
          })
        }

        if (errorMessage.includes('no encontrado')) {
          return httpContext.response.status(404).send({
            error: errorMessage
          })
        }

        if (errorMessage.includes('debe estar sincronizado')) {
          return httpContext.response.status(400).send({
            error: errorMessage
          })
        }
      }

      return httpContext.response.status(500).send({
        error: 'Error al sincronizar tareas con Asana'
      })
    }
  }
}
