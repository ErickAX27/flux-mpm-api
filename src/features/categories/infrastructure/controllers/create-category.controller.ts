import { HttpContext } from '@adonisjs/core/http'
import { CreateCategoryUseCase } from '../../application/create-category/create-category.use-case.js'
import { CategoryRepository } from '../repositories/create-category.repository.js'
import { Category } from '../../domain/interfaces/category.interface.js'
import { createCategoryValidator } from '#validators/category'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la creación de categorías
 * Maneja las solicitudes HTTP relacionadas con la creación de categorías
 */
export default class CreateCategoryController {
  private readonly categoryRepository: CategoryRepository
  private readonly createCategoryUseCase: CreateCategoryUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.categoryRepository = new CategoryRepository()
    this.createCategoryUseCase = new CreateCategoryUseCase(this.categoryRepository)
  }

  /**
   * Maneja la solicitud de creación de una categoría
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la categoría creada o error
   * @swagger
   * /api/v1/categories:
   *   post:
   *     tags:
   *       - Categories
   *     summary: Crear una nueva categoría
   *     description: Crea una nueva categoría en el sistema
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - categoryName
   *               - categoryValue
   *               - code
   *             properties:
   *               categoryName:
   *                 type: string
   *                 description: Nombre de la categoría
   *                 example: "Categoría de Desarrollo"
   *               categoryValue:
   *                 type: string
   *                 description: Valor de la categoría
   *                 example: "DEV"
   *               code:
   *                 type: string
   *                 description: Código único de la categoría
   *                 example: "CAT001"
   *     responses:
   *       201:
   *         description: Categoría creada exitosamente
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
   *                   example: "Categoría de Desarrollo"
   *                 categoryValue:
   *                   type: string
   *                   example: "DEV"
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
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
   *       409:
   *         description: Conflicto - Ya existe una categoría con el mismo código
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const data = httpContext.request.all()
      const payload = await createCategoryValidator.validate(data)

      const category: Category = {
        categoryName: payload.categoryName,
        categoryValue: payload.categoryValue,
        workspaceId: payload.workspaceId
      }

      const newCategory = await this.createCategoryUseCase.execute(category)
      httpContext.response.created(newCategory)
    } catch (error) {
      if (error instanceof errors.E_VALIDATION_ERROR) {
        httpContext.response.status(422).send({
          status: 422,
          code: 'VALIDATION_ERROR',
          message: 'Entidad no procesable',
          errors: error.messages
        })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
