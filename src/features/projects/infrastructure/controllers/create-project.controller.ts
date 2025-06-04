import { HttpContext } from '@adonisjs/core/http'
import { CreateProjectUseCase } from '../../application/create-project/create-project.use-case.js'
import { ProjectRepository } from '../repositories/create-project.repository.js'
import { Project } from '../../domain/interfaces/project.interface.js'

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
   * @param {HttpContext} root0 - Contexto HTTP
   * @param {HttpContext['request']} root0.request - Objeto de solicitud HTTP
   * @param {HttpContext['response']} root0.response - Objeto de respuesta HTTP
   * @returns {Promise<void>} Respuesta HTTP con el proyecto creado o error
   * @swagger
   * /api/v1/projects:
   *   post:
   *     tags:
   *       - Projects
   *     summary: Crear un nuevo proyecto
   *     description: Crea un nuevo proyecto en el sistema. Requiere autenticación.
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
   *                 status:
   *                   type: string
   *                   example: "active"
   *                 personId:
   *                   type: number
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
   */
  async handle({ request, response }: HttpContext): Promise<void> {
    try {
      const projecto: Project = {
        name: request.input('name'),
        photo: request.input('photo') || null,
        description: request.input('description') || null,
        status: request.input('status'),
        personId: request.input('personId')
      }
      const project = await this.createProjectUseCase.execute(projecto)
      response.created(project)
    } catch (error) {
      response.badRequest({ error: error.message })
    }
  }
}
