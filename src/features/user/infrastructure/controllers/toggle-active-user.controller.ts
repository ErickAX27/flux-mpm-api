/**
 * Controlador para habilitar o deshabilitar usuario en el sistema FLUX.
 * Cambia el campo active a 0 o 1.
 *
 * @module ToggleActiveUserController
 */
import type { HttpContext } from '@adonisjs/core/http'
import { ToggleActiveUserUseCase } from '../../application/update-user/toggle-active-user.use-case.js'

/**
 *
 */
export default class ToggleActiveUserController {
  private readonly toggleActiveUserUseCase: ToggleActiveUserUseCase

  /**
   * Inicializa el controlador con su caso de uso y repositorio.
   */
  constructor() {
    this.toggleActiveUserUseCase = new ToggleActiveUserUseCase()
  }

  /**
   * Cambia el estado activo de un usuario.
   * @swagger
   * /api/v1/users/{id}/toggle-active:
   *   put:
   *     summary: Habilita o deshabilita un usuario (cambia el campo active)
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
   *               active:
   *                 type: integer
   *                 enum: [0, 1]
   *                 description: Estado del usuario (0 = inactivo, 1 = activo)
   *             required:
   *               - active
   *     responses:
   *       200:
   *         description: Usuario actualizado correctamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/User'
   *       400:
   *         description: Error al cambiar estado de usuario
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 code:
   *                   type: string
   *                   example: USER_TOGGLE_ACTIVE_ERROR
   *
   * @param {Object} ctx Contexto HTTP de AdonisJS
   * @param {Object} ctx.request Objeto de la petición HTTP
   * @param {Object} ctx.response Objeto de respuesta HTTP
   * @returns {Promise<void>} Retorna la respuesta HTTP con el usuario actualizado
   */
  async handle({ request, response }: HttpContext): Promise<void> {
    try {
      const id = request.param('id')
      const { active } = request.only(['active'])
      const user = await this.toggleActiveUserUseCase.execute({ id, active })
      return response.status(200).json(user)
    } catch (error) {
      return response.status(400).json({
        message: error instanceof Error ? error.message : 'Error al cambiar estado de usuario',
        code: 'USER_TOGGLE_ACTIVE_ERROR'
      })
    }
  }
}
