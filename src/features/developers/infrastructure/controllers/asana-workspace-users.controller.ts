import { HttpContext } from '@adonisjs/core/http'
import { AsanaGetWorkspaceUsersUseCase } from '../../application/asana-get-workspace-users/asana-get-workspace-users.use-case.js'
import { AsanaAssignGidUseCase } from '../../application/asana-assign-gid/asana-assign-gid.use-case.js'
import { AsanaSyncDeveloperRepository } from '../repositories/asana-sync-developer.repository.js'
import { AsanaTokenRepository } from '../../../asana/infrastructure/repositories/asana-token.repository.js'
import { AsanaAccountService } from '../../../asana/infrastructure/services/asana-account.service.js'
import { AsanaWorkspaceRepository } from '../../../asana/infrastructure/repositories/asana-workspace.repository.js'
import { AsanaTokenService } from '../../../asana/infrastructure/services/asana-token.service.js'

/**
 * Controlador para manejar usuarios del workspace de Asana y asignación de GIDs
 * Maneja las solicitudes HTTP relacionadas con la obtención de usuarios y asignación de GIDs
 */
export default class AsanaWorkspaceUsersController {
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaAccountService: AsanaAccountService
  private readonly developerRepository: AsanaSyncDeveloperRepository
  private readonly asanaWorkspaceRepository: AsanaWorkspaceRepository
  private readonly asanaTokenService: AsanaTokenService
  private readonly asanaGetWorkspaceUsersUseCase: AsanaGetWorkspaceUsersUseCase
  private readonly asanaAssignGidUseCase: AsanaAssignGidUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y los casos de uso
   */
  constructor() {
    this.asanaTokenRepository = new AsanaTokenRepository()
    this.asanaAccountService = new AsanaAccountService()
    this.developerRepository = new AsanaSyncDeveloperRepository()
    this.asanaWorkspaceRepository = new AsanaWorkspaceRepository()
    this.asanaTokenService = new AsanaTokenService(this.asanaTokenRepository)
    this.asanaGetWorkspaceUsersUseCase = new AsanaGetWorkspaceUsersUseCase(
      this.asanaTokenService,
      this.asanaAccountService,
      this.developerRepository
    )
    this.asanaAssignGidUseCase = new AsanaAssignGidUseCase(
      this.asanaTokenService,
      this.developerRepository
    )
  }

  /**
   * Maneja la solicitud para obtener usuarios del workspace de Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de usuarios o error
   * @swagger
   * /api/v1/developers/workspace/{workspaceId}/asana-workspace-users:
   *   get:
   *     tags:
   *       - Developers
   *       - Asana
   *     summary: Obtener usuarios del workspace de Asana
   *     description: Obtiene todos los usuarios del workspace de Asana, excluyendo los GIDs ya registrados en desarrolladores. Requiere autenticación y un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: workspaceId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del workspace local
   *         example: 1
   *     responses:
   *       200:
   *         description: Lista de usuarios obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 users:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       gid:
   *                         type: string
   *                         description: GID del usuario en Asana
   *                         example: "1202463514306541"
   *                       name:
   *                         type: string
   *                         description: Nombre del usuario
   *                         example: "Juan Pérez"
   *                       email:
   *                         type: string
   *                         description: Email del usuario
   *                         example: "juan.perez@example.com"
   *                 message:
   *                   type: string
   *                   example: "Usuarios del workspace obtenidos exitosamente"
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
   *         description: Token de Asana expirado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El token de Asana ha expirado. Por favor, refresque su sesión de Asana"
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
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al obtener usuarios del workspace de Asana"
   */
  async getWorkspaceUsers(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const workspaceId = Number(httpContext.request.param('workspaceId'))

      if (!workspaceId) {
        return httpContext.response.badRequest({ error: 'ID de workspace inválido' })
      }

      // Obtener el workspace por su ID local para obtener su GID de Asana
      const workspace = await this.asanaWorkspaceRepository.findById(workspaceId)
      if (!workspace) {
        return httpContext.response.notFound({ error: 'Workspace no encontrado' })
      }

      const users = await this.asanaGetWorkspaceUsersUseCase.execute(
        user!.id,
        workspace.workspaceGid
      )
      httpContext.response.ok({
        users,
        message: 'Usuarios del workspace obtenidos exitosamente'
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

      console.error('Error en AsanaWorkspaceUsersController.getWorkspaceUsers:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al obtener usuarios del workspace de Asana'
      })
    }
  }

  /**
   * Maneja la solicitud para asignar un GID de Asana a un desarrollador
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el GID asignado
   * @swagger
   * /api/v1/developers/{developerId}/asana-assign-gid:
   *   post:
   *     tags:
   *       - Developers
   *       - Asana
   *     summary: Asignar GID de Asana a un desarrollador
   *     description: Asigna un GID específico de Asana a un desarrollador. Requiere autenticación y un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: developerId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del desarrollador al que se va a asignar el GID
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - asanaGid
   *             properties:
   *               asanaGid:
   *                 type: string
   *                 description: GID de Asana a asignar
   *                 example: "1202463514306541"
   *     responses:
   *       200:
   *         description: GID asignado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 asanaGid:
   *                   type: string
   *                   description: GID asignado
   *                   example: "1202463514306541"
   *                 message:
   *                   type: string
   *                   example: "GID de Asana asignado exitosamente"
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
   *         description: Token de Asana expirado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El token de Asana ha expirado. Por favor, refresque su sesión de Asana"
   *       404:
   *         description: Desarrollador no encontrado o GID no existe en Asana
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Desarrollador no encontrado"
   *       409:
   *         description: GID ya asignado a otro desarrollador
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "El GID 1202463514306541 ya está asignado a otro desarrollador"
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al asignar GID de Asana"
   */
  async assignGid(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const developerId = Number(httpContext.request.param('developerId'))
      const { asanaGid } = httpContext.request.only(['asanaGid'])

      if (!developerId) {
        return httpContext.response.badRequest({ error: 'ID de desarrollador inválido' })
      }

      if (!asanaGid) {
        return httpContext.response.badRequest({ error: 'GID de Asana es requerido' })
      }

      const assignedGid = await this.asanaAssignGidUseCase.execute(developerId, asanaGid, user!.id)
      httpContext.response.ok({
        asanaGid: assignedGid,
        message: 'GID de Asana asignado exitosamente'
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

      if (
        error.message.includes('Desarrollador no encontrado') ||
        error.message.includes('no existe en Asana')
      ) {
        return httpContext.response.status(404).send({
          error: error.message
        })
      }

      if (error.message.includes('ya está asignado a otro desarrollador')) {
        return httpContext.response.status(409).send({
          error: error.message
        })
      }

      console.error('Error en AsanaWorkspaceUsersController.assignGid:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al asignar GID de Asana'
      })
    }
  }

  /**
   * Maneja la solicitud para limpiar el GID de Asana de un desarrollador
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con confirmación
   * @swagger
   * /api/v1/developers/{developerId}/asana-gid:
   *   delete:
   *     tags:
   *       - Developers
   *       - Asana
   *     summary: Limpiar GID de Asana de un desarrollador
   *     description: Elimina la asignación de GID de Asana de un desarrollador. Requiere autenticación.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: developerId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del desarrollador
   *         example: 1
   *     responses:
   *       200:
   *         description: GID eliminado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "GID de Asana eliminado exitosamente"
   *       404:
   *         description: Desarrollador no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Desarrollador no encontrado"
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al eliminar GID de Asana"
   */
  async clearAsanaGid(httpContext: HttpContext): Promise<void> {
    try {
      const developerId = Number(httpContext.request.param('developerId'))

      if (!developerId) {
        return httpContext.response.badRequest({ error: 'ID de desarrollador inválido' })
      }

      // Obtener el desarrollador
      const developer = await this.developerRepository.findById(developerId)
      if (!developer) {
        return httpContext.response.notFound({ error: 'Desarrollador no encontrado' })
      }

      // Limpiar el GID de Asana
      await this.developerRepository.update(developerId, {
        asanaAccountGid: null
      })

      httpContext.response.ok({
        message: 'GID de Asana eliminado exitosamente'
      })
    } catch (error) {
      console.error('Error en AsanaWorkspaceUsersController.clearAsanaGid:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al eliminar GID de Asana'
      })
    }
  }
}
