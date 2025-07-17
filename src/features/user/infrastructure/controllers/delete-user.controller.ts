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
