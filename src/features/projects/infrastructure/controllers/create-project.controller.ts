import { HttpContext } from '@adonisjs/core/http'
import { CreateProjectUseCase } from '../../application/create-project/create-project.use-case.js'
import { ProjectRepository } from '../repositories/create-project.repository.js'
import { Project } from '../../domain/interfaces/project.interface.js'
import { createProjectValidator } from '#validators/project'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la creación de proyectos
 * Maneja las solicitudes HTTP relacionadas con la creación de proyectos
 */
export default class CreateProjectController {
  private readonly projectRepository: ProjectRepository
  private readonly createProjectUseCase: CreateProjectUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    this.createProjectUseCase = new CreateProjectUseCase(this.projectRepository)
  }

  /**
   * Maneja la solicitud de creación de un proyecto
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el proyecto creado o error
   * @swagger
   * /api/v1/projects:
   *   post:
   *     tags:
   *       - Projects
   *     summary: Crear un nuevo proyecto
   *     description: Crea un nuevo proyecto en el sistema. Requiere autenticación y genera un código único para el proyecto.
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - status
   *               - personId
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nombre del proyecto
   *                 example: "Proyecto de Desarrollo Web"
   *               photo:
   *                 type: string
   *                 description: URL de la foto del proyecto
   *                 example: "https://ejemplo.com/foto.jpg"
   *               description:
   *                 type: string
   *                 description: Descripción detallada del proyecto
   *                 example: "Proyecto para desarrollar una aplicación web moderna"
   *               status:
   *                 type: string
   *                 description: Estado actual del proyecto
   *                 enum: [analysis, active, pause, finished, cancelled]
   *                 example: "active"
   *               personId:
   *                 type: number
   *                 description: ID de la persona asignada al proyecto
   *                 example: 1
   *     responses:
   *       201:
   *         description: Proyecto creado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                   example: 1
   *                 name:
   *                   type: string
   *                   example: "Proyecto de Desarrollo Web"
   *                 code:
   *                   type: string
   *                   description: Código único generado para el proyecto
   *                   example: "24PDW001001"
   *                 uuid:
   *                   type: string
   *                   description: Token único del proyecto
   *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   *                 photo:
   *                   type: string
   *                   example: "https://ejemplo.com/foto.jpg"
   *                 description:
   *                   type: string
   *                   example: "Proyecto para desarrollar una aplicación web moderna"
   *                 status:
   *                   type: string
   *                   example: "active"
   *                 personId:
   *                   type: number
   *                   example: 1
   *                 userId:
   *                   type: number
   *                   description: ID del usuario que creó el proyecto
   *                   example: 1
   *                 createdAt:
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
   *         description: Conflicto - Ya existe un proyecto con el mismo nombre
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const data = httpContext.request.all()
      const payload = await createProjectValidator.validate(data)
      const projecto: Project = {
        name: payload.name,
        photo: payload.photo,
        description: payload.description,
        status: payload.status,
        personId: payload.personId,
        userId: user!.id,
        categoryId: payload.categoryId,
        workspaceId: payload.workspaceId,
        projectGid: payload.projectGid || null,
        teamGid: payload.teamGid || null
      }
      const project = await this.createProjectUseCase.execute(projecto)
      httpContext.response.created(project)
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
