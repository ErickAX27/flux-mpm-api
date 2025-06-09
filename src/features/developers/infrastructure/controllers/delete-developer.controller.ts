import { HttpContext } from '@adonisjs/core/http'
import { DeleteDeveloperUseCase } from '../../application/delete-developer/delete-developer.use-case.js'
import { DeveloperRepository } from '../repositories/delete-developer.repository.js'

/**
 * Controlador para la eliminación de desarrolladores
 * Maneja las solicitudes HTTP relacionadas con la eliminación de desarrolladores
 */
export default class DeleteDeveloperController {
  private readonly developerRepository: DeveloperRepository
  private readonly deleteDeveloperUseCase: DeleteDeveloperUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.developerRepository = new DeveloperRepository()
    this.deleteDeveloperUseCase = new DeleteDeveloperUseCase(this.developerRepository)
  }

  /**
   * Maneja la solicitud de eliminación de un desarrollador
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP sin contenido (204) o error
   * @swagger
   * /api/v1/developers/{id}:
   *   delete:
   *     tags:
   *       - Developers
   *     summary: Eliminar un desarrollador (soft delete)
   *     description: Realiza una eliminación lógica (soft delete) de un desarrollador. El desarrollador no se elimina físicamente de la base de datos, solo se marca como eliminado.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del desarrollador a eliminar
   *         example: 1
   *     responses:
   *       204:
   *         description: Desarrollador eliminado exitosamente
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
   *         description: Desarrollador no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      await this.deleteDeveloperUseCase.execute(httpContext.params.id)
      httpContext.response.noContent()
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
