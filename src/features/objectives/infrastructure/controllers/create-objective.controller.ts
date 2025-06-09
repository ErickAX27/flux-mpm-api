import { HttpContext } from '@adonisjs/core/http'
import { CreateObjectiveUseCase } from '../../application/create-objective/create-objective.use-case.js'
import { ObjectiveRepository } from '../repositories/create-objective.repository.js'
import { CreateObjectiveDto } from '../../domain/interfaces/objective.interface.js'
import { DateTime } from 'luxon'

/**
 * Controlador para la creación de objetivos
 */
export default class CreateObjectiveController {
  private readonly objectiveRepository: ObjectiveRepository
  private readonly createObjectiveUseCase: CreateObjectiveUseCase

  /**
   * Constructor del controlador
   */
  constructor() {
    this.objectiveRepository = new ObjectiveRepository()
    this.createObjectiveUseCase = new CreateObjectiveUseCase(this.objectiveRepository)
  }

  /**
   * Maneja la solicitud de creación de un objetivo
   * @param httpContext - Contexto HTTP de la solicitud
   * @returns Promise<void>
   * @swagger
   * /api/v1/objectives:
   *   post:
   *     tags:
   *       - Objectives
   *     summary: Crear un nuevo objetivo
   *     description: Crea un nuevo objetivo con una categoría principal y categorías adicionales
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - projectId
   *               - developerId
   *               - categoryId
   *               - objective
   *               - activity
   *               - startDate
   *               - systemsIds
   *             properties:
   *               projectId:
   *                 type: number
   *                 description: ID del proyecto
   *                 example: 1
   *               developerId:
   *                 type: number
   *                 description: ID del desarrollador
   *                 example: 1
   *               categoryId:
   *                 type: number
   *                 description: ID de la categoría principal
   *                 example: 1
   *               objective:
   *                 type: string
   *                 description: Descripción del objetivo
   *                 example: "Implementar autenticación"
   *               activity:
   *                 type: string
   *                 enum: [Backend, Frontend, FullStack, Mockup, DevOps]
   *                 description: Tipo de actividad
   *                 example: "Backend"
   *               startDate:
   *                 type: string
   *                 format: date-time
   *                 description: Fecha de inicio
   *                 example: "2024-03-20T10:00:00Z"
   *               endDate:
   *                 type: string
   *                 format: date-time
   *                 description: Fecha de fin (opcional)
   *                 example: "2024-03-27T10:00:00Z"
   *               systemsIds:
   *                 type: array
   *                 items:
   *                   type: number
   *                 description: IDs de las categorías adicionales
   *                 example: [2, 3]
   *     responses:
   *       201:
   *         description: Objetivo creado exitosamente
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
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const objectiveData = httpContext.request.body()

      const objective: CreateObjectiveDto = {
        projectId: objectiveData.projectId,
        developerId: objectiveData.developerId,
        categoryId: objectiveData.categoryId,
        objective: objectiveData.objective,
        activity: objectiveData.activity,
        startDate: DateTime.fromISO(objectiveData.startDate),
        endDate: objectiveData.endDate
          ? DateTime.fromISO(objectiveData.endDate)
          : DateTime.fromISO(objectiveData.startDate).plus({ days: 7 }),
        systemsIds: objectiveData.systemsIds
      }

      const createdObjective = await this.createObjectiveUseCase.execute(objective)
      httpContext.response.created(createdObjective)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
