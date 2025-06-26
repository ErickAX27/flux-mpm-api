import { HttpContext } from '@adonisjs/core/http'
import { AsanaGetAccountUseCase } from '../../application/asana-get-account/asana-get-account.use-case.js'
import { AsanaSyncDeveloperRepository } from '../repositories/asana-sync-developer.repository.js'
import { AsanaTokenRepository } from '../../../asana/infrastructure/repositories/asana-token.repository.js'
import { AsanaAccountService } from '../../../asana/infrastructure/services/asana-account.service.js'

/**
 * Controlador para obtener el GID de una cuenta de Asana por email
 * Maneja las solicitudes HTTP relacionadas con la obtención de GIDs de Asana
 */
export default class AsanaGetAccountController {
  private readonly asanaTokenRepository: AsanaTokenRepository
  private readonly asanaAccountService: AsanaAccountService
  private readonly developerRepository: AsanaSyncDeveloperRepository
  private readonly asanaGetAccountUseCase: AsanaGetAccountUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios, servicios y el caso de uso
   */
  constructor() {
    this.asanaTokenRepository = new AsanaTokenRepository()
    this.asanaAccountService = new AsanaAccountService()
    this.developerRepository = new AsanaSyncDeveloperRepository()
    this.asanaGetAccountUseCase = new AsanaGetAccountUseCase(
      this.asanaTokenRepository,
      this.asanaAccountService,
      this.developerRepository
    )
  }

  /**
   * Maneja la solicitud para obtener el GID de Asana de un desarrollador
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el GID de Asana o error
   * @swagger
   * /api/v1/developers/{developerId}/asana-get-account:
   *   post:
   *     tags:
   *       - Developers
   *       - Asana
   *     summary: Obtener GID de cuenta de Asana por email
   *     description: Obtiene el GID de una cuenta de Asana usando el email del desarrollador y lo guarda en la base de datos. Requiere autenticación y un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: developerId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del desarrollador cuyo GID de Asana se va a obtener
   *         example: 1
   *     responses:
   *       200:
   *         description: GID de Asana obtenido exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 asanaGid:
   *                   type: string
   *                   description: GID de la cuenta de Asana
   *                   example: "1202463514306541"
   *                 message:
   *                   type: string
   *                   example: "GID de Asana obtenido y guardado exitosamente"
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
   *         description: Desarrollador no encontrado o usuario no existe en Asana
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "No se encontró un usuario de Asana con el email: developer@example.com"
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Error al obtener GID de Asana"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const developerId = Number(httpContext.request.param('developerId'))

      if (!developerId) {
        return httpContext.response.badRequest({ error: 'ID de desarrollador inválido' })
      }

      const asanaGid = await this.asanaGetAccountUseCase.execute(developerId, user!.id)
      httpContext.response.ok({
        asanaGid,
        message: 'GID de Asana obtenido y guardado exitosamente'
      })
    } catch (error) {
      if (error.message.includes('token de Asana ha expirado')) {
        return httpContext.response.status(403).send({
          error: error.message
        })
      }

      if (error.message.includes('Desarrollador no encontrado')) {
        return httpContext.response.status(404).send({
          error: error.message
        })
      }

      if (error.message.includes('No se encontró un usuario de Asana')) {
        return httpContext.response.status(404).send({
          error: error.message
        })
      }

      if (error.message.includes('No se encontró un token de Asana')) {
        return httpContext.response.status(400).send({
          error: error.message
        })
      }

      console.error('Error en AsanaGetAccountController:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al obtener GID de Asana'
      })
    }
  }

  /**
   * Maneja la solicitud para verificar si el email de un desarrollador existe en Asana
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el resultado de la verificación
   * @swagger
   * /api/v1/developers/{developerId}/verify-email:
   *   post:
   *     tags:
   *       - Developers
   *       - Asana
   *     summary: Verificar si el email de un desarrollador existe en Asana
   *     description: Verifica si el email (asanaId) de un desarrollador existe en Asana. Requiere autenticación y un token válido de Asana.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: developerId
   *         schema:
   *           type: integer
   *         required: true
   *         description: ID del desarrollador cuyo email se va a verificar en Asana
   *         example: 1
   *     responses:
   *       200:
   *         description: Verificación completada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 exists:
   *                   type: boolean
   *                   description: true si el email existe en Asana, false en caso contrario
   *                   example: true
   *                 message:
   *                   type: string
   *                   example: "Email encontrado en Asana"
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
   *                   example: "Error al verificar email en Asana"
   */
  async verifyEmail(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const developerId = Number(httpContext.request.param('developerId'))

      if (!developerId) {
        return httpContext.response.badRequest({ error: 'ID de desarrollador inválido' })
      }

      // Obtener el desarrollador para obtener su asanaId (email)
      const developer = await this.developerRepository.findById(developerId)
      if (!developer) {
        return httpContext.response.status(404).send({
          error: 'Desarrollador no encontrado'
        })
      }

      const exists = await this.asanaGetAccountUseCase.verifyEmailExists(
        developer.asanaId,
        user!.id
      )
      httpContext.response.ok({
        exists,
        message: exists ? 'Email encontrado en Asana' : 'Email no encontrado en Asana'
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

      console.error('Error en AsanaGetAccountController.verifyEmail:', error)
      httpContext.response.status(500).send({
        error: 'Error interno del servidor al verificar email en Asana'
      })
    }
  }
}
