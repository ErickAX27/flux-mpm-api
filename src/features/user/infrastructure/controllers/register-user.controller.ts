/**
 * Controlador para completar el registro de usuario desde invitación en el sistema FLUX.
 *
 * @module RegisterUserController
 */
import type { HttpContext } from '@adonisjs/core/http'
import { RegisterUserUseCase } from '../../application/create-user/register-user.use-case.js'

/**
 *
 */
export default class RegisterUserController {
  private readonly registerUserUseCase: RegisterUserUseCase

  /**
   * Inicializa el controlador con su caso de uso.
   */
  constructor() {
    this.registerUserUseCase = new RegisterUserUseCase()
  }

  /**
   * Maneja la solicitud HTTP para completar el registro de usuario desde invitación.
   * @swagger
   * /users/register:
   *   post:
   *     summary: Completa el registro de usuario a partir de una invitación
   *     tags:
   *       - Usuarios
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
   *               password:
   *                 type: string
   *               photo:
   *                 type: string
   *                 format: uri
   *                 nullable: true
   *               personId:
   *                 type: integer
   *             required:
   *               - email
   *               - password
   *               - personId
   *     responses:
   *       201:
   *         description: Usuario registrado correctamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *       400:
   *         description: Error al registrar usuario
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 code:
   *                   type: string
   *                   example: USER_REGISTER_ERROR
   *
   * @param {Object} ctx Contexto HTTP de AdonisJS
   * @param {Object} ctx.request Objeto de la petición HTTP
   * @param {Object} ctx.response Objeto de respuesta HTTP
   * @returns {Promise<void>} Retorna la respuesta HTTP con el resultado del registro
   */
  async handle({ request, response }: HttpContext): Promise<void> {
    try {
      const { email, password, photo, personId } = request.only([
        'email',
        'password',
        'photo',
        'personId'
      ])
      const result = await this.registerUserUseCase.execute({ email, password, photo, personId })
      return response.status(201).json(result)
    } catch (error) {
      return response.status(400).json({
        message: error instanceof Error ? error.message : 'Error al registrar usuario',
        code: 'USER_REGISTER_ERROR'
      })
    }
  }
}
