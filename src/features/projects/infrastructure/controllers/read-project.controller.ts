import { HttpContext } from '@adonisjs/core/http'
import { ReadProjectUseCase } from '../../application/read-project/read-project.use-case.js'
import { ProjectRepository } from '../repositories/read-project.repository.js'

/**
 * Controlador para la lectura de proyectos
 * Maneja las solicitudes HTTP relacionadas con la obtención de proyectos
 */
export default class ReadProjectController {
  private readonly projectRepository: ProjectRepository
  private readonly readProjectUseCase: ReadProjectUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    this.readProjectUseCase = new ReadProjectUseCase(this.projectRepository)
  }

  /**
   * Maneja la solicitud para obtener todos los proyectos
   * @param {HttpContext} root0 - Contexto HTTP
   * @param {HttpContext['request']} root0.request - Objeto de solicitud HTTP
   * @param {HttpContext['response']} root0.response - Objeto de respuesta HTTP
   * @returns {Promise<void>} Respuesta HTTP con la lista de proyectos o error
   * @swagger
   * /api/v1/projects:
   *   get:
   *     tags:
   *       - Projects
   *     summary: Obtener todos los proyectos
   *     description: Retorna una lista de todos los proyectos. Permite filtrar por estado.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [analysis, active, pause, finished, cancelled]
   *         description: Filtrar proyectos por estado
   *         example: "active"
   *     responses:
   *       200:
   *         description: Lista de proyectos obtenida exitosamente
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
   *                   name:
   *                     type: string
   *                     example: "Proyecto de Desarrollo Web"
   *                   status:
   *                     type: string
   *                     example: "active"
   *                   personId:
   *                     type: number
   *                     example: 1
   *                   createdAt:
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
  async index({ request, response }: HttpContext): Promise<void> {
    try {
      const filters = request.qs()
      const projects = await this.readProjectUseCase.findAll(filters)
      response.ok(projects)
    } catch (error) {
      response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud para obtener un proyecto por ID
   * @param {HttpContext} root0 - Contexto HTTP
   * @param {HttpContext['params']} root0.params - Parámetros de la ruta
   * @param {HttpContext['response']} root0.response - Objeto de respuesta HTTP
   * @returns {Promise<void>} Respuesta HTTP con el proyecto encontrado o error
   * @swagger
   * /api/v1/projects/{id}:
   *   get:
   *     tags:
   *       - Projects
   *     summary: Obtener un proyecto por ID
   *     description: Retorna los detalles de un proyecto específico por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del proyecto
   *         example: 1
   *     responses:
   *       200:
   *         description: Proyecto encontrado exitosamente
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
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *       404:
   *         description: Proyecto no encontrado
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
  async show({ params, response }: HttpContext): Promise<void> {
    try {
      const project = await this.readProjectUseCase.findById(params.id)
      if (!project) {
        response.notFound({ error: 'Proyecto no encontrado' })
        return
      }
      response.ok(project)
    } catch (error) {
      response.badRequest({ error: error.message })
    }
  }
}
