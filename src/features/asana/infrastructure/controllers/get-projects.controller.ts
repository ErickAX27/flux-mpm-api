import { HttpContext } from '@adonisjs/core/http'
import { GetProjectsUseCase } from '../../application/get-projects/get-projects.use-case.js'
import { AsanaTokenRepository } from '../repositories/asana-token.repository.js'
import { AsanaTokenService } from '../services/asana-token.service.js'
import { AsanaProjectService } from '../services/asana-project.service.js'
import { AsanaWorkspaceRepository } from '../repositories/asana-workspace.repository.js'

/**
 * Controlador para obtener proyectos de Asana
 * Maneja las solicitudes HTTP relacionadas con la obtención de proyectos de Asana de un workspace específico
 */
export default class GetProjectsController {
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaTokenService: AsanaTokenService
  private readonly asanaProjectService: AsanaProjectService
  private readonly asanaWorkspaceRepository: AsanaWorkspaceRepository
  private readonly getProjectsUseCase: GetProjectsUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y el caso de uso
   */
  constructor() {
    this.asanaTokenRepository = new AsanaTokenRepository()
    this.asanaTokenService = new AsanaTokenService(this.asanaTokenRepository)
    this.asanaProjectService = new AsanaProjectService()
    this.asanaWorkspaceRepository = new AsanaWorkspaceRepository()
    this.getProjectsUseCase = new GetProjectsUseCase(
      this.asanaTokenService,
      this.asanaProjectService
    )
  }

  /**
   * Maneja la solicitud para obtener proyectos de Asana de un workspace específico
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de proyectos o error
   * @swagger
   * /api/v1/asana/workspaces/{workspaceId}/projects:
   *   get:
   *     tags:
   *       - Asana
   *       - Projects
   *     summary: Obtener proyectos de Asana de un workspace
   *     description: Obtiene todos los proyectos de un workspace específico de Asana para el usuario autenticado. Requiere un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: workspaceId
   *         required: true
   *         schema:
   *           type: string
   *         description: ID del workspace local
   *         example: "1"
   *     responses:
   *       200:
   *         description: Lista de proyectos obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 projects:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       gid:
   *                         type: string
   *                         description: GID del proyecto en Asana
   *                         example: "1202463514306542"
   *                       name:
   *                         type: string
   *                         description: Nombre del proyecto
   *                         example: "Mi Proyecto"
   *                       notes:
   *                         type: string
   *                         description: Descripción del proyecto
   *                         example: "Descripción del proyecto"
   *                       color:
   *                         type: string
   *                         description: Color del proyecto
   *                         example: "light-green"
   *                       archived:
   *                         type: boolean
   *                         description: Indica si el proyecto está archivado
   *                         example: false
   *                       completed:
   *                         type: boolean
   *                         description: Indica si el proyecto está completado
   *                         example: false
   *                       dueDate:
   *                         type: string
   *                         description: Fecha de vencimiento del proyecto
   *                         example: "2024-02-01"
   *                       startOn:
   *                         type: string
   *                         description: Fecha de inicio del proyecto
   *                         example: "2024-01-01"
   *                       htmlNotes:
   *                         type: string
   *                         description: Notas del proyecto en formato HTML
   *                         example: "<p>Descripción del proyecto</p>"
   *                       modifiedAt:
   *                         type: string
   *                         description: Fecha de última modificación
   *                         example: "2024-01-15T10:30:00Z"
   *                       taskCount:
   *                         type: number
   *                         description: Número total de tareas
   *                         example: 25
   *                       completedTaskCount:
   *                         type: number
   *                         description: Número de tareas completadas
   *                         example: 15
   *                       incompleteTaskCount:
   *                         type: number
   *                         description: Número de tareas incompletas
   *                         example: 10
   *                 message:
   *                   type: string
   *                   example: "Proyectos de Asana obtenidos exitosamente"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El ID del workspace es requerido"
   *       404:
   *         description: Workspace no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Workspace no encontrado"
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
   *                   example: "Error al obtener proyectos de Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const { workspaceId } = httpContext.params

      if (!workspaceId) {
        return httpContext.response.status(400).send({
          error: 'El ID del workspace es requerido'
        })
      }

      // Obtener el workspace local por su ID
      const workspace = await this.asanaWorkspaceRepository.findById(Number.parseInt(workspaceId))

      if (!workspace) {
        return httpContext.response.status(404).send({
          error: 'Workspace no encontrado'
        })
      }

      // Verificar que el workspace pertenece al usuario autenticado
      if (workspace.userId !== user!.id) {
        return httpContext.response.status(403).send({
          error: 'No tienes permisos para acceder a este workspace'
        })
      }

      // Usar el workspaceGid para obtener los proyectos de Asana
      const projects = await this.getProjectsUseCase.execute(user!.id, workspace.workspaceGid)

      httpContext.response.ok({
        projects,
        message: 'Proyectos de Asana obtenidos exitosamente'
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

      console.error('Error en GetProjectsController:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al obtener proyectos de Asana'
      })
    }
  }
}
