import { HttpContext } from '@adonisjs/core/http'
import { AsanaObjectiveLogRepository } from '../repositories/asana-objective-log.repository.js'
import Project from '#models/project'
import type AsanaObjectiveLog from '#models/asana_objective_log'

/**
 * Controlador para obtener logs de Asana
 * Maneja las solicitudes HTTP relacionadas con la obtención de logs de eventos de Asana
 */
export default class GetAsanaLogsController {
  private readonly asanaObjectiveLogRepository: AsanaObjectiveLogRepository

  /**
   * Constructor del controlador
   */
  constructor() {
    this.asanaObjectiveLogRepository = new AsanaObjectiveLogRepository()
  }

  /**
   * Obtiene todos los logs de Asana con paginación y filtros.
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de logs o error
   * @swagger
   * /api/v1/asana/logs:
   *   get:
   *     tags:
   *       - Asana
   *       - Logs
   *     summary: Obtener logs de Asana
   *     description: Obtiene todos los logs de eventos de Asana con paginación
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         required: false
   *         schema:
   *           type: integer
   *         description: Número de página
   *         example: 1
   *       - in: query
   *         name: limit
   *         required: false
   *         schema:
   *           type: integer
   *         description: Límite de registros por página
   *         example: 50
   *       - in: query
   *         name: projectId
   *         required: false
   *         schema:
   *           type: integer
   *         description: Filtrar por ID del proyecto local
   *         example: 1
   *       - in: query
   *         name: taskGid
   *         required: false
   *         schema:
   *           type: string
   *         description: Filtrar por GID de la tarea
   *         example: "1202463514306543"
   *       - in: query
   *         name: action
   *         required: false
   *         schema:
   *           type: string
   *         description: Filtrar por acción
   *         example: "changed"
   *       - in: query
   *         name: resourceType
   *         required: false
   *         schema:
   *           type: string
   *         description: Filtrar por tipo de recurso
   *         example: "task"
   *     responses:
   *       200:
   *         description: Lista de logs obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 logs:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: number
   *                         description: ID del log
   *                         example: 1
   *                       projectGid:
   *                         type: string
   *                         description: GID del proyecto en Asana
   *                         example: "1202463514306542"
   *                       taskGid:
   *                         type: string
   *                         description: GID de la tarea en Asana
   *                         example: "1202463514306543"
   *                       parentGid:
   *                         type: string
   *                         nullable: true
   *                         description: GID del recurso padre
   *                         example: "1202463514306544"
   *                       action:
   *                         type: string
   *                         description: Acción realizada
   *                         example: "changed"
   *                       resourceType:
   *                         type: string
   *                         description: Tipo de recurso
   *                         example: "task"
   *                       userGid:
   *                         type: string
   *                         nullable: true
   *                         description: GID del usuario
   *                         example: "1202463514306545"
   *                       details:
   *                         type: string
   *                         nullable: true
   *                         description: Detalles del evento
   *                         example: "{\"resourceName\":\"Tarea de ejemplo\"}"
   *                       eventDate:
   *                         type: string
   *                         description: Fecha del evento
   *                         example: "2024-01-15T10:30:00Z"
   *                       createdAt:
   *                         type: string
   *                         description: Fecha de creación del log
   *                         example: "2024-01-15T10:30:00Z"
   *                       updatedAt:
   *                         type: string
   *                         description: Fecha de actualización del log
   *                         example: "2024-01-15T10:30:00Z"
   *                 meta:
   *                   type: object
   *                   properties:
   *                     currentPage:
   *                       type: number
   *                       description: Página actual
   *                       example: 1
   *                     lastPage:
   *                       type: number
   *                       description: Última página
   *                       example: 5
   *                     perPage:
   *                       type: number
   *                       description: Registros por página
   *                       example: 50
   *                     total:
   *                       type: number
   *                       description: Total de registros
   *                       example: 250
   *                 message:
   *                   type: string
   *                   example: "Logs de Asana obtenidos exitosamente"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El proyecto no tiene un GID de Asana asociado"
   *       403:
   *         description: No tienes permisos para acceder a este proyecto
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "No tienes permisos para acceder a este proyecto"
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
   *                   example: "Error al obtener logs de Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const {
        page = 1,
        limit = 50,
        projectId,
        taskGid,
        action,
        resourceType
      } = httpContext.request.qs()

      let logs: AsanaObjectiveLog[]
      let meta: {
        currentPage: number
        lastPage: number
        perPage: number
        total: number
      }

      // Aplicar filtros según los parámetros de consulta
      if (projectId) {
        // Obtener el proyecto por su ID local
        const project = await Project.findOrFail(Number.parseInt(projectId))

        // Verificar que el proyecto pertenece al usuario autenticado
        if (project.userId !== user!.id) {
          return httpContext.response.status(403).send({
            error: 'No tienes permisos para acceder a este proyecto'
          })
        }

        // Verificar que el proyecto tiene un projectGid
        if (!project.projectGid) {
          return httpContext.response.status(400).send({
            error: 'El proyecto no tiene un GID de Asana asociado'
          })
        }

        // Obtener logs del proyecto usando el projectGid
        const projectLogs = await this.asanaObjectiveLogRepository.findByProjectGid(
          project.projectGid
        )
        logs = projectLogs
        meta = {
          currentPage: 1,
          lastPage: 1,
          perPage: projectLogs.length,
          total: projectLogs.length
        }
      } else if (taskGid) {
        const taskLogs = await this.asanaObjectiveLogRepository.findByTaskGid(taskGid)
        logs = taskLogs
        meta = {
          currentPage: 1,
          lastPage: 1,
          perPage: taskLogs.length,
          total: taskLogs.length
        }
      } else if (action) {
        const actionLogs = await this.asanaObjectiveLogRepository.findByAction(action)
        logs = actionLogs
        meta = {
          currentPage: 1,
          lastPage: 1,
          perPage: actionLogs.length,
          total: actionLogs.length
        }
      } else if (resourceType) {
        const resourceLogs = await this.asanaObjectiveLogRepository.findByResourceType(resourceType)
        logs = resourceLogs
        meta = {
          currentPage: 1,
          lastPage: 1,
          perPage: resourceLogs.length,
          total: resourceLogs.length
        }
      } else {
        // Obtener todos los logs con paginación
        const result = await this.asanaObjectiveLogRepository.findAllPaginated(
          Number.parseInt(page),
          Number.parseInt(limit)
        )
        logs = result.data
        meta = result.meta
      }

      httpContext.response.ok({
        logs,
        meta,
        message: 'Logs de Asana obtenidos exitosamente'
      })
    } catch (error) {
      if (error.message.includes('Record not found')) {
        return httpContext.response.status(404).send({
          error: 'Proyecto no encontrado'
        })
      }

      console.error('Error al obtener logs de Asana:', error)
      return httpContext.response.status(500).send({
        error: 'Error al obtener logs de Asana'
      })
    }
  }
}
