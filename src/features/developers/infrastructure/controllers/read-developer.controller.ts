import { HttpContext } from '@adonisjs/core/http'
import { ReadDeveloperUseCase } from '../../application/read-developer/read-developer.use-case.js'
import { DeveloperRepository } from '../repositories/read-developer.repository.js'

/**
 * Controlador para la lectura de desarrolladores
 * Maneja las solicitudes HTTP relacionadas con la obtención de desarrolladores
 */
export default class ReadDeveloperController {
  private readonly developerRepository: DeveloperRepository
  private readonly readDeveloperUseCase: ReadDeveloperUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.developerRepository = new DeveloperRepository()
    this.readDeveloperUseCase = new ReadDeveloperUseCase(this.developerRepository)
  }

  /**
   * Maneja la solicitud para obtener todos los desarrolladores
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de desarrolladores o error
   * @swagger
   * /api/v1/developers:
   *   get:
   *     tags:
   *       - Developers
   *     summary: Obtener todos los desarrolladores
   *     description: Retorna una lista de todos los desarrolladores activos. Permite filtrar por workspaceId.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: workspaceId
   *         schema:
   *           type: number
   *         description: Filtrar desarrolladores por ID del workspace
   *         example: 1
   *     responses:
   *       200:
   *         description: Lista de desarrolladores obtenida exitosamente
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
   *                   personId:
   *                     type: number
   *                     example: 1
   *                   developmentCategoryId:
   *                     type: number
   *                     example: 1
   *                   asanaAccountGid:
   *                     type: string
   *                     example: "123456789"
   *                   gitlabId:
   *                     type: string
   *                     example: "987654321"
   *                   workspaceId:
   *                     type: number
   *                     description: ID del workspace del desarrollador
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
      const developers = await this.readDeveloperUseCase.findAll(filters)
      httpContext.response.ok(developers)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud para obtener un desarrollador por ID
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el desarrollador encontrado o error
   * @swagger
   * /api/v1/developers/{id}:
   *   get:
   *     tags:
   *       - Developers
   *     summary: Obtener un desarrollador por ID
   *     description: Retorna los detalles de un desarrollador específico por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del desarrollador
   *         example: 1
   *     responses:
   *       200:
   *         description: Desarrollador encontrado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                   example: 1
   *                 personId:
   *                   type: number
   *                   example: 1
   *                 level:
   *                   type: string
   *                   example: "SDL1"
   *                 asanaId:
   *                   type: string
   *                   example: "123456789"
   *                 gitlabId:
   *                   type: string
   *                   example: "987654321"
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *       404:
   *         description: Desarrollador no encontrado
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
      const developer = await this.readDeveloperUseCase.findById(httpContext.params.id)
      if (!developer) {
        httpContext.response.notFound({ error: 'Desarrollador no encontrado' })
        return
      }
      httpContext.response.ok(developer)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
