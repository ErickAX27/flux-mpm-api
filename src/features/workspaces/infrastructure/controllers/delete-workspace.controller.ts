import { HttpContext } from '@adonisjs/core/http'
import { DeleteWorkspaceUseCase } from '../../application/delete/delete-workspace.use-case.js'
import { WorkspaceRepository } from '../repositories/delete-workspace.repository.js'

/**
 * Controlador para la eliminación de workspaces
 * Maneja las solicitudes HTTP relacionadas con la eliminación de workspaces
 */
export default class DeleteWorkspaceController {
  private readonly workspaceRepository: WorkspaceRepository
  private readonly deleteWorkspaceUseCase: DeleteWorkspaceUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.workspaceRepository = new WorkspaceRepository()
    this.deleteWorkspaceUseCase = new DeleteWorkspaceUseCase(this.workspaceRepository)
  }

  /**
   * Maneja la solicitud para eliminar un workspace
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con confirmación o error
   * @swagger
   * /api/v1/workspaces/{id}:
   *   delete:
   *     tags:
   *       - Workspaces
   *     summary: Eliminar un workspace
   *     description: Elimina un workspace específico por su ID (soft delete)
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del workspace a eliminar
   *         example: 1
   *     responses:
   *       200:
   *         description: Workspace eliminado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Workspace eliminado exitosamente"
   *       404:
   *         description: Workspace no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Workspace no encontrado"
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      await this.deleteWorkspaceUseCase.execute(httpContext.params.id)
      httpContext.response.ok({ message: 'Workspace eliminado exitosamente' })
    } catch (error) {
      if (error.code === 'E_ROW_NOT_FOUND') {
        httpContext.response.notFound({ error: 'Workspace no encontrado' })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
