/**
 * @swagger
 * /api/project/photo:
 *   post:
 *     summary: Sube la foto de un proyecto
 *     tags:
 *       - Projects
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               projectId:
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
import { UploadProjectPhotoUseCase } from '../../application/upload-photo/upload-project-photo.use-case.js'
import { ProjectPhotoRepository } from '../repositories/project-photo.repository.js'
import fs from 'node:fs/promises'

/**
 * Controlador para subir la foto de un proyecto.
 */
export default class UploadProjectPhotoController {
  /**
   * Sube la foto de un proyecto.
   * @param ctx HttpContext
   * @param ctx.request Request
   * @param ctx.response Response
   * @returns Response
   */
  public async handle({ request, response }: HttpContext): Promise<void> {
    const projectId = request.input('projectId')
    const photo = request.file('photo')
    if (!photo) {
      return response.badRequest({ error: 'No file uploaded' })
    }
    if (!photo.tmpPath) {
      return response.badRequest({ error: 'No file path found' })
    }
    const buffer = await fs.readFile(photo.tmpPath)
    const useCase = new UploadProjectPhotoUseCase(new ProjectPhotoRepository())
    const url = await useCase.execute(projectId, buffer, photo.clientName, photo.type ?? '')
    return response.ok({ url })
  }
}
