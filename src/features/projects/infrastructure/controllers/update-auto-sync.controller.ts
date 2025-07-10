import { HttpContext } from '@adonisjs/core/http'
import { UpdateAutoSyncUseCase } from '../../application/update-auto-sync/update-auto-sync.use-case.js'
import { ProjectRepository } from '../repositories/update-project.repository.js'

/**
 * Controlador para activar o desactivar el autoSync de un proyecto
 * @swagger
 * /api/v1/projects/{id}/auto-sync:
 *   put:
 *     tags:
 *       - Projects
 *     summary: Activar o desactivar el autoSync de un proyecto
 *     description: Actualiza el campo autoSync de un proyecto existente.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: number
 *         description: ID del proyecto a actualizar
 *         example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               autoSync:
 *                 type: boolean
 *                 description: Nuevo valor de autoSync
 *                 example: true
 *     responses:
 *       200:
 *         description: Proyecto actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: number
 *                 autoSync:
 *                   type: boolean
 *       400:
 *         description: Error en la solicitud
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Proyecto no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export default class UpdateAutoSyncController {
  private readonly projectRepository: ProjectRepository
  private readonly updateAutoSyncUseCase: UpdateAutoSyncUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    this.updateAutoSyncUseCase = new UpdateAutoSyncUseCase(this.projectRepository)
  }

  /**
   * Maneja la solicitud para activar o desactivar el autoSync de un proyecto
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el proyecto actualizado o error
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const { id } = httpContext.params
      const project = await this.updateAutoSyncUseCase.execute(Number(id))
      httpContext.response.ok({ id: project.id, autoSync: project.autoSync ? 1 : 0 })
    } catch (error) {
      if (error.message.includes('not found') || error.message.includes('no existe')) {
        httpContext.response.status(404).send({ error: 'Proyecto no encontrado' })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
