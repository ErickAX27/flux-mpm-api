import { HttpContext } from '@adonisjs/core/http'
import { GetWorkspacesUseCase } from '../../application/get-workspaces/get-workspaces.use-case.js'
import { AsanaTokenRepository } from '../repositories/asana-token.repository.js'
import { AsanaTokenService } from '../services/asana-token.service.js'
import { AsanaWorkspaceService } from '../services/asana-workspace.service.js'

/**
 * Controlador para obtener workspaces de Asana
 * Maneja las solicitudes HTTP relacionadas con la obtención de workspaces de Asana
 */
export default class GetWorkspacesController {
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaTokenService: AsanaTokenService
  private readonly asanaWorkspaceService: AsanaWorkspaceService
  private readonly getWorkspacesUseCase: GetWorkspacesUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y el caso de uso
   */
  constructor() {
    this.asanaTokenRepository = new AsanaTokenRepository()
    this.asanaTokenService = new AsanaTokenService(this.asanaTokenRepository)
    this.asanaWorkspaceService = new AsanaWorkspaceService()
    this.getWorkspacesUseCase = new GetWorkspacesUseCase(
      this.asanaTokenService,
      this.asanaWorkspaceService
    )
  }

  /**
   * Maneja la solicitud para obtener workspaces de Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de workspaces o error
   * @swagger
   * /api/v1/asana/workspaces:
   *   get:
   *     tags:
   *       - Asana
   *       - Workspaces
   *     summary: Obtener workspaces de Asana
   *     description: Obtiene todos los workspaces disponibles de Asana para el usuario autenticado. Requiere un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de workspaces obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 workspaces:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       gid:
   *                         type: string
   *                         description: GID del workspace en Asana
   *                         example: "1202463514306541"
   *                       name:
   *                         type: string
   *                         description: Nombre del workspace
   *                         example: "Mi Workspace"
   *                       resourceType:
   *                         type: string
   *                         description: Tipo de recurso
   *                         example: "workspace"
   *                 message:
   *                   type: string
   *                   example: "Workspaces de Asana obtenidos exitosamente"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "No se encontró un token de Asana para este usuario"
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
   *                   example: "Error al obtener workspaces de Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const workspaces = await this.getWorkspacesUseCase.execute(user!.id)

      httpContext.response.ok({
        workspaces,
        message: 'Workspaces de Asana obtenidos exitosamente'
      })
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

      console.error('Error en GetWorkspacesController:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al obtener workspaces de Asana'
      })
    }
  }
}
