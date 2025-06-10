import { HttpContext } from '@adonisjs/core/http'
import { UpdateObjectiveUseCase } from '../../application/update-objective/update-objective.use-case.js'
import { ObjectiveRepository as UpdateObjectiveRepository } from '../repositories/update-objective.repository.js'
import { ReadObjectiveRepository as ReadObjectiveRepository } from '../repositories/read-objective.repository.js'
import { UpdateObjectiveDto } from '../../domain/interfaces/objective.interface.js'
import { updateObjectiveValidator } from '#validators/objective'
import { errors } from '@vinejs/vine'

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
   *               objective:
   *                 type: string
   *                 description: Descripción del objetivo
   *                 example: "Implementar autenticación"
   *               code:
   *                 type: string
   *                 description: Código único del objetivo
   *                 example: "OBJ-001"
   *               name:
   *                 type: string
   *                 description: Nombre del objetivo
   *                 example: "Autenticación"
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
   *                 objective:
   *                   type: string
   *                   example: "Implementar autenticación"
   *                 code:
   *                   type: string
   *                   example: "OBJ-001"
   *                 name:
   *                   type: string
   *                   example: "Autenticación"
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 deletedAt:
   *                   type: string
   *                   format: date-time
   *                   nullable: true
   *                   example: null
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
   *       422:
   *         description: Error de validación
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 status:
   *                   type: number
   *                   example: 422
   *                 code:
   *                   type: string
   *                   example: "VALIDATION_ERROR"
   *                 message:
   *                   type: string
   *                   example: "Entidad no procesable"
   *                 errors:
   *                   type: array
   *                   items:
   *                     type: object
   *       403:
   *         description: No se puede actualizar un objetivo eliminado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "No se puede actualizar un objetivo eliminado"
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const id = httpContext.request.param('id')
      const data = httpContext.request.body()
      const payload = await updateObjectiveValidator.validate(data)
      const objective: UpdateObjectiveDto = {
        objective: payload.objective,
        name: payload.name
      }

      const updatedObjective = await this.updateObjectiveUseCase.execute(Number(id), objective)
      httpContext.response.ok(updatedObjective)
    } catch (error) {
      if (error.message === 'El objetivo no existe') {
        httpContext.response.notFound({ error: error.message })
      } else if (error.message === 'No se puede actualizar un objetivo eliminado') {
        httpContext.response.forbidden({ error: error.message })
      } else if (error instanceof errors.E_VALIDATION_ERROR) {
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
