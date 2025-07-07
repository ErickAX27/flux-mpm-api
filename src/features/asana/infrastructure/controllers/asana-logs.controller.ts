import { HttpContext } from '@adonisjs/core/http'
import { AsanaObjectiveLogRepository } from '../repositories/asana-objective-log.repository.js'

/**
 * Controlador para consultar logs de Asana
 * Permite obtener logs filtrados por objective, project, etc.
 * @swagger
 * /api/v1/asana-logs/objective/{objectiveId}:
 *   get:
 *     tags:
 *       - Asana
 *       - Logs
 *     summary: Obtener logs de un objective
 *     description: Obtiene todos los logs de Asana relacionados con un objective específico
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: objectiveId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del objective
 *     responses:
 *       200:
 *         description: Lista de logs del objective
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AsanaObjectiveLog'
 *       404:
 *         description: Objective no encontrado
 * /api/v1/asana-logs/project/{projectId}:
 *   get:
 *     tags:
 *       - Asana
 *       - Logs
 *     summary: Obtener logs de un project
 *     description: Obtiene todos los logs de Asana relacionados con un project específico
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID del project
 *     responses:
 *       200:
 *         description: Lista de logs del project
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/AsanaObjectiveLog'
 *       404:
 *         description: Project no encontrado
 */
export default class AsanaLogsController {
  private readonly asanaObjectiveLogRepository: AsanaObjectiveLogRepository

  /**
   * Constructor del controlador
   */
  constructor() {
    this.asanaObjectiveLogRepository = new AsanaObjectiveLogRepository()
  }

  /**
   * Obtiene todos los logs de un objective específico
   * @param httpContext - Contexto HTTP de AdonisJS
   * @returns void
   */
  async getLogsByObjective(httpContext: HttpContext): Promise<void> {
    const objectiveId = httpContext.request.param('objectiveId')

    if (!objectiveId || Number.isNaN(Number(objectiveId))) {
      return httpContext.response.badRequest({ error: 'ID de objective inválido' })
    }

    try {
      const logs = await this.asanaObjectiveLogRepository.findByObjectiveIdWithRelations(
        Number(objectiveId)
      )

      if (logs.length === 0) {
        return httpContext.response.notFound({
          error: 'No se encontraron logs para este objective',
          objectiveId: Number(objectiveId)
        })
      }

      httpContext.response.ok({
        objectiveId: Number(objectiveId),
        totalLogs: logs.length,
        logs
      })
    } catch (error) {
      console.error('Error al obtener logs por objective:', error)
      return httpContext.response.internalServerError({
        error: 'Error interno del servidor al obtener logs'
      })
    }
  }

  /**
   * Obtiene todos los logs de un project específico
   * @param httpContext - Contexto HTTP de AdonisJS
   * @returns void
   */
  async getLogsByProject(httpContext: HttpContext): Promise<void> {
    const projectId = httpContext.request.param('projectId')

    if (!projectId || Number.isNaN(Number(projectId))) {
      return httpContext.response.badRequest({ error: 'ID de project inválido' })
    }

    try {
      const logs = await this.asanaObjectiveLogRepository.findByProjectId(Number(projectId))

      if (logs.length === 0) {
        return httpContext.response.notFound({
          error: 'No se encontraron logs para este project',
          projectId: Number(projectId)
        })
      }

      httpContext.response.ok({
        projectId: Number(projectId),
        totalLogs: logs.length,
        logs,
        message: 'Logs de Asana obtenidos exitosamente'
      })
    } catch (error) {
      console.error('Error al obtener logs por project:', error)
      return httpContext.response.internalServerError({
        error: 'Error interno del servidor al obtener logs'
      })
    }
  }

  /**
   * Obtiene todos los logs con paginación
   * @param httpContext - Contexto HTTP de AdonisJS
   * @returns void
   */
  async getAllLogs(httpContext: HttpContext): Promise<void> {
    const page = Number(httpContext.request.input('page', 1))
    const limit = Number(httpContext.request.input('limit', 50))

    try {
      const result = await this.asanaObjectiveLogRepository.findAllPaginated(page, limit)

      httpContext.response.ok({
        data: result.data,
        meta: result.meta
      })
    } catch (error) {
      console.error('Error al obtener todos los logs:', error)
      return httpContext.response.internalServerError({
        error: 'Error interno del servidor al obtener logs'
      })
    }
  }
}
