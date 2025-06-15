import { HttpContext } from '@adonisjs/core/http'
import { UpdateDeveloperUseCase } from '../../application/update-developer/update-developer.use-case.js'
import { DeveloperRepository as UpdateDeveloperRepository } from '../repositories/update-developer.repository.js'
import { DeveloperRepository as ReadDeveloperRepository } from '../repositories/read-developer.repository.js'
import { Developer } from '../../domain/interfaces/developer.interface.js'
import { updateDeveloperValidator } from '#validators/developer'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la actualización de desarrolladores
 * Maneja las solicitudes HTTP relacionadas con la actualización de desarrolladores
 */
export default class UpdateDeveloperController {
  private readonly developerRepository: UpdateDeveloperRepository
  private readonly readDeveloperRepository: ReadDeveloperRepository
  private readonly updateDeveloperUseCase: UpdateDeveloperUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el caso de uso
   */
  constructor() {
    this.developerRepository = new UpdateDeveloperRepository()
    this.readDeveloperRepository = new ReadDeveloperRepository()
    this.updateDeveloperUseCase = new UpdateDeveloperUseCase(
      this.developerRepository,
      this.readDeveloperRepository
    )
  }

  /**
   * Maneja la solicitud de actualización de un desarrollador
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el desarrollador actualizado o error
   * @swagger
   * /api/v1/developers/{id}:
   *   put:
   *     tags:
   *       - Developers
   *     summary: Actualizar un desarrollador
   *     description: Actualiza los datos de un desarrollador existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del desarrollador a actualizar
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               level:
   *                 type: string
   *                 enum: [SDL TRAINEE, SDL1, SDL2, SDL3, SDL TECH LEADER, SDL HEAD LEADER, SDL SPECIALIST]
   *                 description: Nivel del desarrollador
   *                 example: "SDL1"
   *               asanaId:
   *                 type: string
   *                 description: ID de Asana del desarrollador
   *                 example: "123456789"
   *               gitlabId:
   *                 type: string
   *                 description: ID de GitLab del desarrollador
   *                 example: "987654321"
   *             description: Nota: El campo personId no puede ser actualizado
   *     responses:
   *       200:
   *         description: Desarrollador actualizado exitosamente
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
   *         description: Desarrollador no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const id = httpContext.request.param('id')
      const developerData = httpContext.request.body()
      const payload = await updateDeveloperValidator.validate(developerData)
      const developer: Developer = {
        developmentCategoryId: payload.developmentCategoryId,
        asanaId: payload.asanaId,
        gitlabId: payload.gitlabId
      }

      const updatedDeveloper = await this.updateDeveloperUseCase.execute(Number(id), developer)
      httpContext.response.ok(updatedDeveloper)
    } catch (error) {
      if (error.message === 'El desarrollador no existe') {
        httpContext.response.notFound({ error: error.message })
      } else if (error.message === 'No se puede actualizar un desarrollador eliminado') {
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
