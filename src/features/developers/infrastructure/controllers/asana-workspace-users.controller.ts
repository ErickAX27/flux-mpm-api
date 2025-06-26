import { HttpContext } from '@adonisjs/core/http'
import { AsanaGetWorkspaceUsersUseCase } from '../../application/asana-get-workspace-users/asana-get-workspace-users.use-case.js'
import { AsanaAssignGidUseCase } from '../../application/asana-assign-gid/asana-assign-gid.use-case.js'
import { AsanaSyncDeveloperRepository } from '../repositories/asana-sync-developer.repository.js'
import { AsanaTokenRepository } from '../../../asana/infrastructure/repositories/asana-token.repository.js'
import { AsanaAccountService } from '../../../asana/infrastructure/services/asana-account.service.js'

/**
 * Controlador para manejar usuarios del workspace de Asana y asignación de GIDs
 * Maneja las solicitudes HTTP relacionadas con la obtención de usuarios y asignación de GIDs
 */
export default class AsanaWorkspaceUsersController {
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaAccountService: AsanaAccountService
  private readonly developerRepository: AsanaSyncDeveloperRepository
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
    this.asanaGetWorkspaceUsersUseCase = new AsanaGetWorkspaceUsersUseCase(
      this.asanaTokenRepository,
      this.asanaAccountService,
      this.developerRepository
    )
    this.asanaAssignGidUseCase = new AsanaAssignGidUseCase(
      this.asanaTokenRepository,
      this.developerRepository
    )
  }

  /**
   * Maneja la solicitud para obtener usuarios del workspace de Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de usuarios disponibles
   * @swagger
   * /api/v1/developers/asana-workspace-users:
   *   get:
   *     tags:
   *       - Developers
   *       - Asana
   *     summary: Obtener usuarios del workspace de Asana
   *     description: Obtiene todos los usuarios del workspace de Asana, excluyendo los GIDs ya registrados en desarrolladores. Requiere autenticación y un token válido de Asana.
   *     security:
   *       - bearerAuth: []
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
   *                         example: "John Doe"
   *                       email:
   *                         type: string
   *                         description: Email del usuario
   *                         example: "john.doe@example.com"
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
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al obtener usuarios del workspace"
   */
  async getWorkspaceUsers(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()

      const users = await this.asanaGetWorkspaceUsersUseCase.execute(user!.id)
      httpContext.response.ok({
        users,
        message: 'Usuarios del workspace obtenidos exitosamente'
      })
    } catch (error) {
      if (error.message.includes('token de Asana ha expirado')) {
        return httpContext.response.status(403).send({
          error: error.message
        })
      }

      if (error.message.includes('No se encontró un token de Asana')) {
        return httpContext.response.status(400).send({
          error: error.message
        })
      }

      console.error('Error en AsanaWorkspaceUsersController.getWorkspaceUsers:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al obtener usuarios del workspace'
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
      if (error.message.includes('token de Asana ha expirado')) {
        return httpContext.response.status(403).send({
          error: error.message
        })
      }

      if (error.message.includes('No se encontró un token de Asana')) {
        return httpContext.response.status(400).send({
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
}
