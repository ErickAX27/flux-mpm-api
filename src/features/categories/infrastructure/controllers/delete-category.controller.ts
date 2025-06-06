import { HttpContext } from '@adonisjs/core/http'
import { DeleteCategoryUseCase } from '../../application/delete-category/delete-category.use-case.js'
import { CategoryRepository } from '../repositories/delete-category.repository.js'

/**
 * Controlador para la eliminación de categorías
 * Maneja las solicitudes HTTP relacionadas con la eliminación de categorías
 */
export default class DeleteCategoryController {
  private readonly categoryRepository: CategoryRepository
  private readonly deleteCategoryUseCase: DeleteCategoryUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.categoryRepository = new CategoryRepository()
    this.deleteCategoryUseCase = new DeleteCategoryUseCase(this.categoryRepository)
  }

  /**
   * Maneja la solicitud de eliminación de una categoría
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP sin contenido (204) o error
   * @swagger
   * /api/v1/categories/{id}:
   *   delete:
   *     tags:
   *       - Categories
   *     summary: Eliminar una categoría (soft delete)
   *     description: Realiza una eliminación lógica (soft delete) de una categoría. La categoría no se elimina físicamente de la base de datos, solo se marca como eliminada.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la categoría a eliminar
   *         example: 1
   *     responses:
   *       204:
   *         description: Categoría eliminada exitosamente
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
   *         description: Categoría no encontrada
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      await this.deleteCategoryUseCase.execute(httpContext.params.id)
      httpContext.response.noContent()
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
