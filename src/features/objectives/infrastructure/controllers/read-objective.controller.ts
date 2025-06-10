import { HttpContext } from '@adonisjs/core/http'
import { ReadObjectiveUseCase } from '../../application/read-objective/read-objective.use-case.js'
import { ReadObjectiveRepository } from '../repositories/read-objective.repository.js'

/**
 * Controlador para la lectura de objetivos
 */
export default class ReadObjectiveController {
  private readonly objectiveRepository: ReadObjectiveRepository
  private readonly readObjectiveUseCase: ReadObjectiveUseCase

  /**
   * Constructor del controlador
   */
  constructor() {
    this.objectiveRepository = new ReadObjectiveRepository()
    this.readObjectiveUseCase = new ReadObjectiveUseCase(this.objectiveRepository)
  }

  /**
   * Maneja la solicitud para obtener todos los objetivos
   * @param httpContext - Contexto HTTP de la solicitud
   * @returns Promise<void>
   * @swagger
   * /api/v1/objectives:
   *   get:
   *     tags:
   *       - Objectives
   *     summary: Obtener todos los objetivos
   *     description: Retorna una lista de todos los objetivos activos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de objetivos obtenida exitosamente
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
   *                   projectId:
   *                     type: number
   *                     example: 1
   *                   developerId:
   *                     type: number
   *                     example: 1
   *                   categoryId:
   *                     type: number
   *                     example: 1
   *                   objective:
   *                     type: string
   *                     example: "Implementar autenticación"
   *                   activity:
   *                     type: string
   *                     example: "Backend"
   *                   code:
   *                     type: string
   *                     example: "PROJ-001-CAT-001-CAT-002"
   *                   systems:
   *                     type: string
   *                     example: "Sistema 1, Sistema 2"
   *                   startDate:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-03-20T10:00:00Z"
   *                   endDate:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-03-27T10:00:00Z"
   *                   project:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: number
   *                         example: 1
   *                       name:
   *                         type: string
   *                         example: "Proyecto 1"
   *                   developer:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: number
   *                         example: 1
   *                       level:
   *                         type: string
   *                         example: "SDL1"
   *                   category:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: number
   *                         example: 1
   *                       categoryName:
   *                         type: string
   *                         example: "Categoría 1"
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async index(httpContext: HttpContext): Promise<void> {
    try {
      const objectives = await this.readObjectiveUseCase.findAll()
      httpContext.response.ok(objectives)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud para obtener un objetivo por su ID
   * @param httpContext - Contexto HTTP de la solicitud
   * @returns Promise<void>
   * @swagger
   * /api/v1/objectives/{id}:
   *   get:
   *     tags:
   *       - Objectives
   *     summary: Obtener un objetivo por ID
   *     description: Retorna un objetivo específico por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del objetivo
   *         example: 1
   *     responses:
   *       200:
   *         description: Objetivo obtenido exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                   example: 1
   *                 projectId:
   *                   type: number
   *                   example: 1
   *                 developerId:
   *                   type: number
   *                   example: 1
   *                 categoryId:
   *                   type: number
   *                   example: 1
   *                 objective:
   *                   type: string
   *                   example: "Implementar autenticación"
   *                 activity:
   *                   type: string
   *                   example: "Backend"
   *                 code:
   *                   type: string
   *                   example: "PROJ-001-CAT-001-CAT-002"
   *                 systems:
   *                   type: string
   *                   example: "Sistema 1, Sistema 2"
   *                 startDate:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 endDate:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-27T10:00:00Z"
   *                 project:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: number
   *                       example: 1
   *                     name:
   *                       type: string
   *                       example: "Proyecto 1"
   *                 developer:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: number
   *                       example: 1
   *                     level:
   *                       type: string
   *                       example: "SDL1"
   *                 category:
   *                   type: object
   *                   properties:
   *                     id:
   *                       type: number
   *                       example: 1
   *                     categoryName:
   *                       type: string
   *                       example: "Categoría 1"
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
  async show(httpContext: HttpContext): Promise<void> {
    try {
      const id = httpContext.request.param('id')
      const objective = await this.readObjectiveUseCase.findById(Number(id))

      if (!objective) {
        httpContext.response.notFound({ error: 'Objetivo no encontrado' })
        return
      }

      httpContext.response.ok(objective)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
