/**
 * @swagger
 * /api/project/photo:
 *   get:
 *     summary: Obtiene la URL de la foto de un proyecto
 *     tags:
 *       - Projects
 *     parameters:
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: integer
 *         required: true
 *         description: ID del proyecto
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
import { GetProjectPhotoUseCase } from '../../application/get-photo/get-project-photo.use-case.js'
import { ProjectPhotoRepository } from '../repositories/project-photo.repository.js'

/**
 * Controlador para obtener la URL de la foto de un proyecto.
 */
export default class GetProjectPhotoController {
  /**
   * Obtiene la URL de la foto de un proyecto.
   * @param ctx HttpContext
   * @param ctx.request Request
   * @param ctx.response Response
   * @returns Response
   */
  public async handle({ request, response }: HttpContext): Promise<void> {
    const projectId = request.input('projectId')
    const useCase = new GetProjectPhotoUseCase(new ProjectPhotoRepository())
    const url = await useCase.execute(projectId)
    return response.ok({ url })
  }
}
