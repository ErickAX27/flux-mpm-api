/**
 * Controlador para invitar a un nuevo usuario al sistema FLUX.
 *
 * @module InviteUserController
 */
import type { HttpContext } from '@adonisjs/core/http'
import { InviteUserUseCase } from '../../application/create-user/invite-user.use-case.js'
import { InviteUserRepository } from '../repositories/invite-user.repository.js'
import { EmailService } from '../../../authentication/infrastructure/services/email.service.js'

/**
 *
 */
export default class InviteUserController {
  private readonly inviteUserUseCase: InviteUserUseCase

  /**
   * Inicializa el controlador con su caso de uso y dependencias.
   */
  constructor() {
    const userRepository = new InviteUserRepository()
    const emailService = new EmailService()
    this.inviteUserUseCase = new InviteUserUseCase(userRepository, emailService)
  }

  /**
   * Maneja la solicitud HTTP para invitar a un usuario.
   * @swagger
   * /users/invite:
   *   post:
   *     summary: Invita a un nuevo usuario al sistema
   *     tags:
   *       - Usuarios
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               email:
   *                 type: string
   *                 format: email
   *             required:
   *               - email
   *     responses:
   *       200:
   *         description: Invitación enviada correctamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *       400:
   *         description: Error al procesar la invitación
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 code:
   *                   type: string
   *                   example: USER_INVITE_ERROR
   *
   * @param {Object} ctx Contexto HTTP de AdonisJS
   * @param {Object} ctx.request Objeto de la petición HTTP
   * @param {Object} ctx.response Objeto de respuesta HTTP
   * @param {Object} ctx.auth Objeto de autenticación de AdonisJS
   * @returns {Promise<void>} Retorna la respuesta HTTP con el resultado de la invitación
   */
  async handle({ request, response, auth }: HttpContext): Promise<void> {
    try {
      const email = request.input('email')
      const inviter = await auth.use('api').authenticate()
      // Asegurarse de que se pasa la instancia de User, no typeof User
      const result = await this.inviteUserUseCase.execute(inviter, email)
      return response.status(200).json(result)
    } catch (error) {
      return response.status(400).json({
        message: error instanceof Error ? error.message : 'Error al procesar la invitación',
        code: 'USER_INVITE_ERROR'
      })
    }
  }
}
