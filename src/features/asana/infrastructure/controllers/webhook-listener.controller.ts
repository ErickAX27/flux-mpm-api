import { HttpContext } from '@adonisjs/core/http'
import { AsanaObjectiveLogRepository } from '../repositories/asana-objective-log.repository.js'
import { AsanaRelationshipResolverService } from '../../domain/services/asana-relationship-resolver.service.js'
import { TaskStatusManagerService } from '../../domain/services/task-status-manager.service.js'
import { DateTime } from 'luxon'
import { AsanaTaskStatusSyncService } from '../services/asana-task-status-sync.service.js'

/**
 * Controlador para recibir webhooks de Asana
 * Maneja las notificaciones enviadas por Asana cuando ocurren eventos en proyectos
 */
export default class WebhookListenerController {
  private readonly asanaObjectiveLogRepository: AsanaObjectiveLogRepository
  private readonly relationshipResolver: AsanaRelationshipResolverService
  private readonly taskStatusManager: TaskStatusManagerService
  private readonly asanaTaskStatusSyncService: AsanaTaskStatusSyncService

  /**
   * Constructor del controlador
   */
  constructor() {
    this.asanaObjectiveLogRepository = new AsanaObjectiveLogRepository()
    this.relationshipResolver = new AsanaRelationshipResolverService()
    this.taskStatusManager = new TaskStatusManagerService()
    this.asanaTaskStatusSyncService = new AsanaTaskStatusSyncService()
  }

  /**
   * Endpoint de prueba para verificar que el webhook listener está funcionando
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP confirmando que el endpoint está activo
   */
  async test(httpContext: HttpContext): Promise<void> {
    httpContext.response.ok({
      message: 'Webhook listener de Asana está funcionando correctamente',
      timestamp: new Date().toISOString(),
      endpoint: '/webhooks/asana',
      cacheStats: this.taskStatusManager.getCacheStats()
    })
  }

  /**
   * Maneja las notificaciones de webhook enviadas por Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP confirmando la recepción del webhook
   * @swagger
   * /webhooks/asana:
   *   post:
   *     tags:
   *       - Asana
   *       - Webhooks
   *     summary: Recibir webhook de Asana
   *     description: Endpoint para recibir notificaciones de webhook de Asana cuando ocurren eventos en proyectos
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               events:
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     action:
   *                       type: string
   *                       description: Acción realizada (added, changed, deleted, etc.)
   *                       example: "changed"
   *                     resource:
   *                       type: object
   *                       properties:
   *                         gid:
   *                           type: string
   *                           description: GID del recurso afectado
   *                           example: "1202463514306542"
   *                         resourceType:
   *                           type: string
   *                           description: Tipo de recurso (task, project, etc.)
   *                           example: "task"
   *                         name:
   *                           type: string
   *                           description: Nombre del recurso
   *                           example: "Tarea de ejemplo"
   *                     parent:
   *                       type: object
   *                       properties:
   *                         gid:
   *                           type: string
   *                           description: GID del recurso padre (si es una subtarea)
   *                           example: "1202463514306543"
   *                         resourceType:
   *                           type: string
   *                           description: Tipo de recurso padre
   *                           example: "task"
   *                     user:
   *                       type: object
   *                       properties:
   *                         gid:
   *                           type: string
   *                           description: GID del usuario que realizó la acción
   *                           example: "1202463514306544"
   *                         name:
   *                           type: string
   *                           description: Nombre del usuario
   *                           example: "Juan Pérez"
   *               sync:
   *                 type: string
   *                 description: Token de sincronización
   *                 example: "sync_token_123456"
   *     responses:
   *       200:
   *         description: Webhook procesado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Webhook procesado exitosamente"
   *       400:
   *         description: Error en el formato del webhook
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Formato de webhook inválido"
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al procesar webhook"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const body = httpContext.request.body()
      const headers = httpContext.request.headers()

      console.error('📥 Webhook recibido de Asana')
      console.error('Headers:', JSON.stringify(headers, null, 2))
      console.error('Body:', JSON.stringify(body, null, 2))

      // Verificar si es una petición de handshake (creación de webhook)
      if (headers['x-hook-secret']) {
        console.error('🤝 Petición de handshake de Asana detectada')
        const hookSecret = Array.isArray(headers['x-hook-secret'])
          ? headers['x-hook-secret'][0]
          : headers['x-hook-secret']
        return this.handleAsanaHandshake(httpContext, hookSecret || '')
      }

      // Verificar si es una petición de prueba de Asana
      if (this.isAsanaTestRequest(body, headers as Record<string, string>)) {
        console.error('🧪 Petición de prueba de Asana detectada')
        return this.handleAsanaTestRequest(httpContext)
      }

      // Verificar que el body contiene eventos
      if (!body.events || !Array.isArray(body.events)) {
        console.error('❌ Webhook sin eventos válidos')
        return httpContext.response.status(400).send({
          error: 'Formato de webhook inválido: se requieren eventos'
        })
      }

      console.error(`✅ Procesando ${body.events.length} eventos`)

      // Procesar cada evento del webhook
      for (const event of body.events) {
        await this.processEvent(event)
      }

      // Responder con éxito (Asana requiere una respuesta 200)
      console.error('✅ Webhook procesado exitosamente')
      httpContext.response.ok({
        message: 'Webhook procesado exitosamente',
        eventsProcessed: body.events.length,
        cacheStats: this.taskStatusManager.getCacheStats()
      })
    } catch (error) {
      console.error('❌ Error al procesar webhook de Asana:', error)
      return httpContext.response.status(500).send({
        error: 'Error al procesar webhook'
      })
    }
  }

  /**
   * Maneja el handshake de Asana para la creación de webhooks
   * @param httpContext Contexto HTTP
   * @param hookSecret Secret enviado por Asana
   */
  private handleAsanaHandshake(httpContext: HttpContext, hookSecret: string): void {
    console.error('🤝 Respondiendo al handshake de Asana con secret:', hookSecret)

    // Asana espera que respondamos con el mismo secret en el header
    httpContext.response.header('X-Hook-Secret', hookSecret)
    httpContext.response.status(200).send({
      message: 'Handshake completado exitosamente',
      status: 'ok'
    })
  }

  /**
   * Detecta si es una petición de prueba de Asana
   * @param body Body de la petición
   * @param headers Headers de la petición
   * @returns true si es una petición de prueba
   */
  private isAsanaTestRequest(
    body: Record<string, unknown>,
    headers: Record<string, string>
  ): boolean {
    // Asana puede enviar peticiones de prueba con diferentes formatos
    const userAgent = headers['user-agent'] || ''

    // Verificar si es una petición de prueba basada en headers
    if (userAgent.includes('Asana') && userAgent.includes('webhook')) {
      return true
    }

    // Verificar si el body tiene un formato de prueba
    if (body && (body.test || body.type === 'test' || body.action === 'test')) {
      return true
    }

    // Verificar si es una petición vacía o muy simple
    if (!body || Object.keys(body).length === 0) {
      return true
    }

    return false
  }

  /**
   * Maneja las peticiones de prueba de Asana
   * @param httpContext Contexto HTTP
   */
  private handleAsanaTestRequest(httpContext: HttpContext): void {
    console.error('✅ Respondiendo a petición de prueba de Asana')
    httpContext.response.ok({
      message: 'Webhook endpoint está funcionando correctamente',
      status: 'ok',
      timestamp: new Date().toISOString()
    })
  }

  /**
   * Procesa un evento individual del webhook de Asana
   * @param {Record<string, unknown>} event - Evento del webhook
   * @returns {Promise<void>}
   */
  private async processEvent(event: Record<string, unknown>): Promise<void> {
    try {
      // Extraer información del evento
      const action = event.action || 'unknown'
      const resource = event.resource as Record<string, unknown>
      const parent = event.parent as Record<string, unknown> | undefined
      const user = event.user as Record<string, unknown> | undefined
      const change = event.change as Record<string, unknown> | undefined
      const createdAt = event.created_at as string | undefined

      if (!resource) {
        console.error('Evento sin recurso:', event)
        return
      }

      // Determinar el projectGid basado en el tipo de recurso
      let projectGid: string
      let taskGid: string
      let parentGid: string | null = null
      let resourceType: string

      // Asegurar que resourceType tenga un valor válido
      resourceType = (resource.resource_type as string) || 'unknown'

      if (resourceType === 'project') {
        // Si el evento es sobre un proyecto
        projectGid = resource.gid as string
        taskGid = resource.gid as string // Para proyectos, usamos el mismo GID
      } else if (resourceType === 'task') {
        // Si el evento es sobre una tarea
        taskGid = resource.gid as string
        if (parent && (parent.resourceType as string) === 'task') {
          parentGid = parent.gid as string
          projectGid = parent.gid as string // Para subtareas, usamos el padre como proyecto
        } else {
          projectGid = resource.gid as string // Para tareas principales, usamos el mismo GID
        }
      } else if (resourceType === 'story') {
        // Si el evento es sobre un story (marcar completada/incompleta)
        if (parent && (parent.resource_type as string) === 'task') {
          taskGid = parent.gid as string
          parentGid = parent.gid as string
          projectGid = parent.gid as string
        } else {
          // Fallback: no hay parent, no se puede actualizar tarea
          console.error('Evento story sin parent de tipo task:', event)
          return
        }
      } else {
        // Para otros tipos de recursos (comment, attachment, etc.)
        projectGid = resource.gid as string
        taskGid = resource.gid as string
      }

      // Resolver las relaciones con objectives y projects
      const { objectiveId, projectId } = await this.relationshipResolver.resolveRelationships(
        taskGid,
        projectGid,
        parentGid
      )

      // Crear el registro del log usando el repositorio con las nuevas relaciones
      await this.asanaObjectiveLogRepository.create({
        projectGid,
        taskGid,
        parentGid,
        action: action as string,
        resourceType,
        userGid: (user?.gid as string) || null,
        details: JSON.stringify({
          resourceName: resource.name,
          userName: user?.name,
          eventData: event,
          objectiveId,
          projectId
        }),
        eventDate: createdAt ? DateTime.fromISO(createdAt) : DateTime.now(),
        objectiveId,
        projectId
      })
      console.error(`Evento de Asana procesado: ${action} en ${resourceType} ${resource.gid}`)

      // Actualizar el estado de la tarea de manera inteligente
      if (resourceType === 'task' || resourceType === 'story') {
        const eventDate = createdAt ? DateTime.fromISO(createdAt) : DateTime.now()
        // Pasar resource_subtype si es story
        const resourceSubtype =
          resourceType === 'story' ? (resource.resource_subtype as string) : undefined
        const wasUpdated = await this.taskStatusManager.updateTaskStatus(
          taskGid,
          action as string,
          change as { field: string; action: string } | undefined,
          eventDate,
          resourceSubtype
        )

        // Sincronizar el estatus real desde Asana
        await this.asanaTaskStatusSyncService.syncStatusFromAsana(taskGid)

        if (wasUpdated) {
          console.error(`✅ Estado de tarea actualizado inteligentemente: ${taskGid}`)
        }
      }
    } catch (error) {
      console.error('Error al procesar evento individual:', error)
      // No lanzamos el error para evitar que falle todo el webhook
    }
  }
}
