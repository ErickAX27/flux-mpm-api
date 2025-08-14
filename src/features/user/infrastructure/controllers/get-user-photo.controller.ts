/**
 * @swagger
 * /api/user/photo:
 *   get:
 *     summary: Obtiene la URL de la foto de un usuario
 *     tags:
 *       - Usuarios
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del usuario
 *     responses:
 *       200:
 *         description: URL de la foto
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                   nullable: true
 */
import type { HttpContext } from '@adonisjs/core/http'
import { GetUserPhotoUseCase } from '../../application/get-photo/get-user-photo.use-case.js'
import { UserPhotoRepository } from '../repositories/user-photo.repository.js'

/**
 * Controlador para obtener la URL de la foto de un usuario.
 */
export default class GetUserPhotoController {
  /**
   * Obtiene la URL de la foto de un usuario.
   * @param ctx HttpContext
   * @param ctx.request Request
   * @param ctx.response Response
   * @returns Response
   */
  public async handle({ request, response }: HttpContext): Promise<void> {
    const userId = request.input('userId')
    const useCase = new GetUserPhotoUseCase(new UserPhotoRepository())
    const url = await useCase.execute(userId)
    return response.ok({ url })
  }
}
