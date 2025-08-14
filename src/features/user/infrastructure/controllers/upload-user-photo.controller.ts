/**
 * @swagger
 * /api/user/photo:
 *   post:
 *     summary: Sube la foto de un usuario
 *     tags:
 *       - Usuarios
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: integer
 *               photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Foto subida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 */
import type { HttpContext } from '@adonisjs/core/http'
import { UploadUserPhotoUseCase } from '../../application/upload-photo/upload-user-photo.use-case.js'
import { UserPhotoRepository } from '../repositories/user-photo.repository.js'
import fs from 'node:fs/promises'

/**
 * Controlador para subir la foto de un usuario.
 */
export default class UploadUserPhotoController {
  /**
   * Sube la foto de un usuario.
   * @param ctx HttpContext
   * @param ctx.request Request
   * @param ctx.response Response
   * @returns Response
   */
  public async handle({ request, response }: HttpContext): Promise<void> {
    const userId = request.input('userId')
    const photo = request.file('photo')
    if (!photo) {
      return response.badRequest({ error: 'No file uploaded' })
    }
    if (!photo.tmpPath) {
      return response.badRequest({ error: 'No file path found' })
    }
    const buffer = await fs.readFile(photo.tmpPath)
    const useCase = new UploadUserPhotoUseCase(new UserPhotoRepository())
    const url = await useCase.execute(userId, buffer, photo.clientName ?? '', photo.type ?? '')
    return response.ok({ url })
  }
}
