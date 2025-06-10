import { HttpContext } from '@adonisjs/core/http'
import { UpdateCategoryUseCase } from '../../application/update-category/update-category.use-case.js'
import { CategoryRepository as UpdateCategoryRepository } from '../repositories/update-category.repository.js'
import { CategoryRepository as ReadCategoryRepository } from '../repositories/read-category.repository.js'
import { Category } from '../../domain/interfaces/category.interface.js'
import { errors } from '@vinejs/vine'
import { updateCategoryValidator } from '#validators/category'

/**
 * Controlador para la actualización de categorías
 * Maneja las solicitudes HTTP relacionadas con la actualización de categorías
 */
export default class UpdateCategoryController {
  private readonly categoryRepository: UpdateCategoryRepository
  private readonly readCategoryRepository: ReadCategoryRepository
  private readonly updateCategoryUseCase: UpdateCategoryUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el caso de uso
   */
  constructor() {
    this.categoryRepository = new UpdateCategoryRepository()
    this.readCategoryRepository = new ReadCategoryRepository()
    this.updateCategoryUseCase = new UpdateCategoryUseCase(
      this.categoryRepository,
      this.readCategoryRepository
    )
  }

  /**
   * Maneja la solicitud de actualización de una categoría
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la categoría actualizada o error
   * @swagger
   * /api/v1/categories/{id}:
   *   put:
   *     tags:
   *       - Categories
   *     summary: Actualizar una categoría
   *     description: Actualiza los datos de una categoría existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la categoría a actualizar
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               categoryName:
   *                 type: string
   *                 description: Nuevo nombre de la categoría
   *                 example: "Categoría Actualizada"
   *               categoryValue:
   *                 type: string
   *                 description: Nuevo valor de la categoría
   *                 example: "DEV_UPD"
   *               code:
   *                 type: string
   *                 description: Nuevo código de la categoría
   *                 example: "CAT002"
   *     responses:
   *       200:
   *         description: Categoría actualizada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                   example: 1
   *                 categoryName:
   *                   type: string
   *                   example: "Categoría Actualizada"
   *                 categoryValue:
   *                   type: string
   *                   example: "DEV_UPD"
   *                 code:
   *                   type: string
   *                   example: "CAT002"
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T11:00:00Z"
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
   *       409:
   *         description: Conflicto - Ya existe una categoría con el mismo código
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const id = httpContext.request.param('id')
      const categoryData = httpContext.request.body()

      // Validación con VineJS
      const payload = await updateCategoryValidator.validate(categoryData)

      const category: Category = {
        categoryValue: payload.categoryValue
      }

      const updatedCategory = await this.updateCategoryUseCase.execute(Number(id), category)
      httpContext.response.ok(updatedCategory)
    } catch (error) {
      // Manejo de errores específicos
      if (error instanceof errors.E_VALIDATION_ERROR) {
        // Error de validación (422 Unprocessable Entity)
        httpContext.response.status(422).send({
          status: 422,
          code: 'VALIDATION_ERROR',
          message: 'Entidad no procesable',
          errors: error.messages
        })
      } else if (error.message === 'La categoría no existe') {
        httpContext.response.notFound({
          error: error.message
        })
      } else if (error.message === 'No se puede actualizar una categoría eliminada') {
        httpContext.response.forbidden({
          error: error.message
        })
      } else {
        httpContext.response.badRequest({
          error: error.message
        })
      }
    }
  }
}
