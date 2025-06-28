import { HttpContext } from '@adonisjs/core/http'
import { ReadWorkspaceUseCase } from '../../application/read/read-workspace.use-case.js'
import { WorkspaceRepository } from '../repositories/read-workspace.repository.js'

/**
 * Controlador para la lectura de workspaces
 * Maneja las solicitudes HTTP relacionadas con la obtención de workspaces
 */
export default class ReadWorkspaceController {
  private readonly workspaceRepository: WorkspaceRepository
  private readonly readWorkspaceUseCase: ReadWorkspaceUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.workspaceRepository = new WorkspaceRepository()
    this.readWorkspaceUseCase = new ReadWorkspaceUseCase(this.workspaceRepository)
  }

  /**
   * Maneja la solicitud para obtener todos los workspaces
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de workspaces o error
   * @swagger
   * /api/v1/workspaces:
   *   get:
   *     tags:
   *       - Workspaces
   *     summary: Obtener todos los workspaces
   *     description: Retorna una lista de todos los workspaces activos. Permite filtrar por userId.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: userId
   *         schema:
   *           type: number
   *         description: Filtrar workspaces por ID del usuario
   *         example: 1
   *     responses:
   *       200:
   *         description: Lista de workspaces obtenida exitosamente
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
   *                     example: "Mi Workspace"
   *                   workspaceGid:
   *                     type: string
   *                     example: "1202463514306541"
   *                   userId:
   *                     type: number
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
        userId: queryParams.userId ? Number(queryParams.userId) : undefined
      }
      const workspaces = await this.readWorkspaceUseCase.findAll(filters)
      httpContext.response.ok(workspaces)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud para obtener un workspace por ID
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el workspace encontrado o error
   * @swagger
   * /api/v1/workspaces/{id}:
   *   get:
   *     tags:
   *       - Workspaces
   *     summary: Obtener un workspace por ID
   *     description: Retorna los detalles de un workspace específico por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del workspace
   *         example: 1
   *     responses:
   *       200:
   *         description: Workspace encontrado exitosamente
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
   *                   example: "Mi Workspace"
   *                 workspaceGid:
   *                   type: string
   *                   example: "1202463514306541"
   *                 userId:
   *                   type: number
   *                   example: 1
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *       404:
   *         description: Workspace no encontrado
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
      const workspace = await this.readWorkspaceUseCase.findById(httpContext.params.id)
      if (!workspace) {
        httpContext.response.notFound({ error: 'Workspace no encontrado' })
        return
      }
      httpContext.response.ok(workspace)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
