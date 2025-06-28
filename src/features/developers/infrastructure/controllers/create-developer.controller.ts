import { HttpContext } from '@adonisjs/core/http'
import { CreateDeveloperUseCase } from '../../application/create-developer/create-developer.use-case.js'
import { DeveloperRepository } from '../repositories/create-developer.repository.js'
import { Developer } from '../../domain/interfaces/developer.interface.js'
import { createDeveloperValidator } from '#validators/developer'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la creación de desarrolladores
 * Maneja las solicitudes HTTP relacionadas con la creación de desarrolladores
 */
export default class CreateDeveloperController {
  private readonly developerRepository: DeveloperRepository
  private readonly createDeveloperUseCase: CreateDeveloperUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.developerRepository = new DeveloperRepository()
    this.createDeveloperUseCase = new CreateDeveloperUseCase(this.developerRepository)
  }

  /**
   * Maneja la solicitud de creación de un desarrollador
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el desarrollador creado o error
   * @swagger
   * /api/v1/developers:
   *   post:
   *     tags:
   *       - Developers
   *     summary: Crear un nuevo desarrollador
   *     description: Crea un nuevo desarrollador en el sistema
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - personId
   *               - level
   *               - asanaId
   *               - gitlabId
   *             properties:
   *               personId:
   *                 type: number
   *                 description: ID de la persona asociada al desarrollador
   *                 example: 1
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
   *     responses:
   *       201:
   *         description: Desarrollador creado exitosamente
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
      const data = httpContext.request.all()
      const payload = await createDeveloperValidator.validate(data)
      const developer: Developer = {
        personId: payload.personId,
        developmentCategoryId: payload.developmentCategoryId,
        gitlabId: payload.gitlabId,
        workspaceId: payload.workspaceId
      }

      const newDeveloper = await this.createDeveloperUseCase.execute(developer)
      httpContext.response.created(newDeveloper)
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
