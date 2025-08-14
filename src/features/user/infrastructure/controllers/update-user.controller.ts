/**
 * Controlador para actualizar usuario en el sistema FLUX.
 * Permite actualizar email y/o contraseña.
 *
 * @module UpdateUserController
 */
import type { HttpContext } from '@adonisjs/core/http'
import { UpdateUserUseCase } from '../../application/update-user/update-user.use-case.js'

/**
 *
 */
export default class UpdateUserController {
  private readonly updateUserUseCase: UpdateUserUseCase

  /**
   * Inicializa el controlador con su caso de uso y repositorio.
   */
  constructor() {
    this.updateUserUseCase = new UpdateUserUseCase()
  }

  /**
   * Actualiza el email y/o la contraseña de un usuario.
   * @swagger
   * /api/v1/users/{id}:
   *   put:
   *     summary: Actualiza el email y/o la contraseña de un usuario
   *     tags:
   *       - Usuarios
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del usuario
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
   *     responses:
   *       200:
   *         description: Usuario actualizado correctamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/User'
   *       400:
   *         description: Error al actualizar usuario
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 code:
   *                   type: string
   *                   example: USER_UPDATE_ERROR
   *
   * @param {Object} ctx Contexto HTTP de AdonisJS
   * @param {Object} ctx.request Objeto de la petición HTTP
   * @param {Object} ctx.response Objeto de respuesta HTTP
   * @returns {Promise<void>} Retorna la respuesta HTTP con el usuario actualizado
   */
  async handle({ request, response }: HttpContext): Promise<void> {
    try {
      const id = request.param('id')
      const { email, password } = request.only(['email', 'password'])
      const user = await this.updateUserUseCase.execute({ id, email, password })
      return response.status(200).json(user)
    } catch (error) {
      return response.status(400).json({
        message: error instanceof Error ? error.message : 'Error al actualizar usuario',
        code: 'USER_UPDATE_ERROR'
      })
    }
  }
}
