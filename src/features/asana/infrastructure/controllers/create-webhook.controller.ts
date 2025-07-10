import { HttpContext } from '@adonisjs/core/http'
import { CreateWebhookUseCase } from '../../application/create-webhook/create-webhook.use-case.js'
import { AsanaTokenRepository } from '../repositories/asana-token.repository.js'
import { AsanaTokenService } from '../services/asana-token.service.js'
import { AsanaWebhookService } from '../services/asana-webhook.service.js'
import Project from '#models/project'
import env from '#start/env'

/**
 * Controlador para crear webhooks de Asana
 * Maneja las solicitudes HTTP relacionadas con la creación de webhooks en proyectos de Asana
 */
export default class CreateWebhookController {
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaTokenService: AsanaTokenService
  private readonly asanaWebhookService: AsanaWebhookService
  private readonly createWebhookUseCase: CreateWebhookUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y el caso de uso
   */
  constructor() {
    this.asanaTokenRepository = new AsanaTokenRepository()
    this.asanaTokenService = new AsanaTokenService(this.asanaTokenRepository)
    this.asanaWebhookService = new AsanaWebhookService()
    this.createWebhookUseCase = new CreateWebhookUseCase(
      this.asanaTokenService,
      this.asanaWebhookService
    )
  }

  /**
   * Maneja la solicitud para crear un webhook de Asana para un proyecto específico
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la información del webhook creado o error
   * @swagger
   * /api/v1/asana/projects/{projectId}/webhooks:
   *   post:
   *     tags:
   *       - Asana
   *       - Webhooks
   *     summary: Crear webhook de Asana para un proyecto
   *     description: Crea un webhook en Asana para un proyecto específico. El webhook enviará notificaciones a la URL configurada en ASANA_WEBHOOK_LISTENER.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: projectId
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del proyecto local
   *         example: "1"
   *     responses:
   *       201:
   *         description: Webhook creado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 webhook:
   *                   type: object
   *                   properties:
   *                     gid:
   *                       type: string
   *                       description: GID del webhook en Asana
   *                       example: "123456789"
   *                     resource:
   *                       type: string
   *                       description: GID del proyecto en Asana
   *                       example: "1202463514306542"
   *                     target:
   *                       type: string
   *                       description: URL del webhook
   *                       example: "https://api.example.com/webhooks/asana"
   *                     active:
   *                       type: boolean
   *                       description: Indica si el webhook está activo
   *                       example: true
   *                     created_at:
   *                       type: string
   *                       description: Fecha de creación del webhook
   *                       example: "2024-01-15T10:30:00Z"
   *                 message:
   *                   type: string
   *                   example: "Webhook de Asana creado exitosamente"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El ID del proyecto es requerido"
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
   *       403:
   *         description: Token de Asana expirado o no autorizado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El token de Asana ha expirado y no se pudo refrescar. Por favor, vuelva a autenticarse con Asana"
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al crear webhook de Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const { projectId } = httpContext.params

      if (!projectId) {
        return httpContext.response.status(400).send({
          error: 'El ID del proyecto es requerido'
        })
      }

      // Obtener el proyecto local por su ID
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

      // Obtener la URL del webhook desde las variables de entorno
      const webhookUrl = env.get('ASANA_WEBHOOK_LISTENER')
      if (!webhookUrl) {
        console.error('ASANA_WEBHOOK_LISTENER no está configurada en las variables de entorno')
        return httpContext.response.status(500).send({
          error:
            'La URL del webhook no está configurada en las variables de entorno. Por favor, configure ASANA_WEBHOOK_LISTENER con la URL completa del endpoint (ej: https://tu-dominio.com/webhooks/asana)'
        })
      }

      console.error('Intentando crear webhook con URL:', webhookUrl)
      console.error('Project GID:', project.projectGid)
      console.error('User ID:', user!.id)

      // Crear el webhook en Asana
      const webhook = await this.createWebhookUseCase.execute(
        user!.id,
        project.projectGid,
        webhookUrl
      )

      httpContext.response.created({
        webhook,
        message: 'Webhook de Asana creado exitosamente'
      })
      project.webhookOn = true
      await project.save()
    } catch (error) {
      if (error.message.includes('No se encontró un token de Asana')) {
        return httpContext.response.status(403).send({
          error:
            'El token de Asana ha expirado y no se pudo refrescar. Por favor, vuelva a autenticarse con Asana'
        })
      }

      if (error.message.includes('No se pudo refrescar el token de Asana')) {
        return httpContext.response.status(403).send({
          error:
            'No se pudo refrescar el token de Asana. Por favor, vuelva a autenticarse con Asana'
        })
      }

      console.error('Error al crear webhook de Asana:', error)
      return httpContext.response.status(500).send({
        error: 'Error al crear webhook de Asana'
      })
    }
  }
}
