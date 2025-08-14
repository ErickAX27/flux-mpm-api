/**
 * Controlador para eliminar usuario (soft delete) en el sistema FLUX.
 *
 * @module DeleteUserController
 */
import type { HttpContext } from '@adonisjs/core/http'
import { DeleteUserUseCase } from '../../application/delete-user/delete-user.use-case.js'

/**
 *
 */
export default class DeleteUserController {
  private readonly deleteUserUseCase: DeleteUserUseCase

  /**
   * Inicializa el controlador con su caso de uso y repositorio.
   */
  constructor() {
    this.deleteUserUseCase = new DeleteUserUseCase()
  }

  /**
   * Elimina (soft delete) un usuario por su ID.
   * @swagger
   * /api/v1/users/{id}:
   *   delete:
   *     summary: Elimina (soft delete) un usuario por su ID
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
   *     responses:
   *       204:
   *         description: Usuario eliminado correctamente (sin contenido)
   *       404:
   *         description: Usuario no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                 code:
   *                   type: string
   *                   example: USER_DELETE_ERROR
   *
   * @param {Object} ctx Contexto HTTP de AdonisJS
   * @param {Object} ctx.params Parámetros de la ruta
   * @param {Object} ctx.response Objeto de respuesta HTTP
   * @returns {Promise<void>} No retorna contenido si la eliminación es exitosa
   */
  async handle({ params, response }: HttpContext): Promise<void> {
    try {
      await this.deleteUserUseCase.execute(params.id)
      return response.noContent()
    } catch (error) {
      return response.status(404).json({
        message: error instanceof Error ? error.message : 'Usuario no encontrado',
        code: 'USER_DELETE_ERROR'
      })
    }
  }
}
