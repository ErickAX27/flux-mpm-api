import { HttpContext } from '@adonisjs/core/http'
import { DeleteObjectiveUseCase } from '../../application/delete-objective/delete-objective.use-case.js'
import { ObjectiveRepository as DeleteObjectiveRepository } from '../repositories/delete-objective.repository.js'
import { ObjectiveRepository as ReadObjectiveRepository } from '../repositories/read-objective.repository.js'

/**
 * Controlador para la eliminación de objetivos
 */
export default class DeleteObjectiveController {
  private readonly deleteObjectiveRepository: DeleteObjectiveRepository
  private readonly readObjectiveRepository: ReadObjectiveRepository
  private readonly deleteObjectiveUseCase: DeleteObjectiveUseCase

  /**
   * Constructor del controlador
   */
  constructor() {
    this.deleteObjectiveRepository = new DeleteObjectiveRepository()
    this.readObjectiveRepository = new ReadObjectiveRepository()
    this.deleteObjectiveUseCase = new DeleteObjectiveUseCase(
      this.deleteObjectiveRepository,
      this.readObjectiveRepository
    )
  }

  /**
   * Maneja la solicitud de eliminación de un objetivo
   * @param httpContext - Contexto HTTP de la solicitud
   * @returns Promise<void>
   * @swagger
   * /api/v1/objectives/{id}:
   *   delete:
   *     tags:
   *       - Objectives
   *     summary: Eliminar un objetivo
   *     description: Elimina un objetivo existente (soft delete)
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del objetivo a eliminar
   *         example: 1
   *     responses:
   *       200:
   *         description: Objetivo eliminado exitosamente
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
   *         description: Objetivo no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const id = httpContext.request.param('id')
      await this.deleteObjectiveUseCase.execute(Number(id))
      httpContext.response.ok({ message: 'Objetivo eliminado exitosamente' })
    } catch (error) {
      if (error.message === 'El objetivo no existe') {
        httpContext.response.notFound({ error: error.message })
      } else if (error.message === 'El objetivo ya ha sido eliminado') {
        httpContext.response.forbidden({ error: error.message })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
