import { HttpContext } from '@adonisjs/core/http'
import { ReadCategoryUseCase } from '../../application/read-category/read-category.use-case.js'
import { CategoryRepository } from '../repositories/read-category.repository.js'

/**
 * Controlador para la lectura de categorías
 * Maneja las solicitudes HTTP relacionadas con la obtención de categorías
 */
export default class ReadCategoryController {
  private readonly categoryRepository: CategoryRepository
  private readonly readCategoryUseCase: ReadCategoryUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.categoryRepository = new CategoryRepository()
    this.readCategoryUseCase = new ReadCategoryUseCase(this.categoryRepository)
  }

  /**
   * Maneja la solicitud para obtener todas las categorías
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de categorías o error
   * @swagger
   * /api/v1/categories:
   *   get:
   *     tags:
   *       - Categories
   *     summary: Obtener todas las categorías
   *     description: Retorna una lista de todas las categorías. Permite filtrar por workspaceId.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: workspaceId
   *         schema:
   *           type: number
   *         description: Filtrar categorías por ID del workspace
   *         example: 1
   *     responses:
   *       200:
   *         description: Lista de categorías obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: object
   *                 properties:
   *                   id:
   *                     type: number
   *                     example: 1
   *                   categoryName:
   *                     type: string
   *                     example: "Categoría de Desarrollo"
   *                   categoryValue:
   *                     type: string
   *                     example: "DEV"
   *                   code:
   *                     type: string
   *                     example: "CAT001"
   *                   workspaceId:
   *                     type: number
   *                     description: ID del workspace de la categoría
   *                     example: 1
   *                   createdAt:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-03-20T10:00:00Z"
   *                   updatedAt:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-03-20T10:00:00Z"
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async index(httpContext: HttpContext): Promise<void> {
    try {
      const queryParams = httpContext.request.qs()
      const filters = {
        workspaceId: queryParams.workspaceId ? Number(queryParams.workspaceId) : undefined
      }
      const categories = await this.readCategoryUseCase.findAll(filters)
      httpContext.response.ok(categories)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud para obtener una categoría por ID
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la categoría encontrada o error
   * @swagger
   * /api/v1/categories/{id}:
   *   get:
   *     tags:
   *       - Categories
   *     summary: Obtener una categoría por ID
   *     description: Retorna los detalles de una categoría específica por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la categoría
   *         example: 1
   *     responses:
   *       200:
   *         description: Categoría encontrada exitosamente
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
   *                 code:
   *                   type: string
   *                   example: "CAT001"
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *       404:
   *         description: Categoría no encontrada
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
   */
  async show(httpContext: HttpContext): Promise<void> {
    try {
      const category = await this.readCategoryUseCase.findById(httpContext.params.id)
      if (!category) {
        httpContext.response.notFound({ error: 'Categoría no encontrada' })
        return
      }
      httpContext.response.ok(category)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
