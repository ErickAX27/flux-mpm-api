import { HttpContext } from '@adonisjs/core/http'
import { UpdateObjectiveUseCase } from '../../application/update-objective/update-objective.use-case.js'
import { ObjectiveRepository as UpdateObjectiveRepository } from '../repositories/update-objective.repository.js'
import { ObjectiveRepository as ReadObjectiveRepository } from '../repositories/read-objective.repository.js'
import { UpdateObjectiveDto } from '../../domain/interfaces/objective.interface.js'
import { DateTime } from 'luxon'

/**
 * Controlador para la actualización de objetivos
 */
export default class UpdateObjectiveController {
  private readonly updateObjectiveRepository: UpdateObjectiveRepository
  private readonly readObjectiveRepository: ReadObjectiveRepository
  private readonly updateObjectiveUseCase: UpdateObjectiveUseCase

  /**
   * Constructor del controlador
   */
  constructor() {
    this.updateObjectiveRepository = new UpdateObjectiveRepository()
    this.readObjectiveRepository = new ReadObjectiveRepository()
    this.updateObjectiveUseCase = new UpdateObjectiveUseCase(
      this.updateObjectiveRepository,
      this.readObjectiveRepository
    )
  }

  /**
   * Maneja la solicitud de actualización de un objetivo
   * @param httpContext - Contexto HTTP de la solicitud
   * @returns Promise<void>
   * @swagger
   * /api/v1/objectives/{id}:
   *   put:
   *     tags:
   *       - Objectives
   *     summary: Actualizar un objetivo
   *     description: Actualiza los datos de un objetivo existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del objetivo a actualizar
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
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
   *                 description: Fecha de fin
   *                 example: "2024-03-27T10:00:00Z"
   *               systems:
   *                 type: string
   *                 description: Lista de sistemas separados por comas
   *                 example: "Sistema 1, Sistema 2"
   *     responses:
   *       200:
   *         description: Objetivo actualizado exitosamente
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
      const objectiveData = httpContext.request.body()

      const objective: UpdateObjectiveDto = {
        projectId: objectiveData.projectId,
        developerId: objectiveData.developerId,
        categoryId: objectiveData.categoryId,
        objective: objectiveData.objective,
        activity: objectiveData.activity,
        startDate: objectiveData.startDate ? DateTime.fromISO(objectiveData.startDate) : undefined,
        endDate: objectiveData.endDate ? DateTime.fromISO(objectiveData.endDate) : undefined,
        systems: objectiveData.systems
      }

      const updatedObjective = await this.updateObjectiveUseCase.execute(Number(id), objective)
      httpContext.response.ok(updatedObjective)
    } catch (error) {
      if (error.message === 'El objetivo no existe') {
        httpContext.response.notFound({ error: error.message })
      } else if (error.message === 'No se puede actualizar un objetivo eliminado') {
        httpContext.response.forbidden({ error: error.message })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
