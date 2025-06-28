import { HttpContext } from '@adonisjs/core/http'
import { CreateWorkspaceUseCase } from '../../application/create/create-workspace.use-case.js'
import { WorkspaceRepository } from '../repositories/create-workspace.repository.js'
import { createWorkspaceValidator } from './validators/create-workspace.validator.js'
import { Workspace } from '../../domain/interfaces/workspace.interface.js'

/**
 * Controlador para la creación de workspaces
 * Maneja las solicitudes HTTP relacionadas con la creación de workspaces
 */
export default class CreateWorkspaceController {
  private readonly workspaceRepository: WorkspaceRepository
  private readonly createWorkspaceUseCase: CreateWorkspaceUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.workspaceRepository = new WorkspaceRepository()
    this.createWorkspaceUseCase = new CreateWorkspaceUseCase(this.workspaceRepository)
  }

  /**
   * Maneja la solicitud para crear un nuevo workspace
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el workspace creado o error
   * @swagger
   * /api/v1/workspaces:
   *   post:
   *     tags:
   *       - Workspaces
   *     summary: Crear un nuevo workspace
   *     description: Crea un nuevo workspace de Asana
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
   *               - workspaceGid
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nombre del workspace
   *                 example: "Mi Workspace"
   *               workspaceGid:
   *                 type: string
   *                 description: GID del workspace en Asana
   *                 example: "1202463514306541"
   *     responses:
   *       201:
   *         description: Workspace creado exitosamente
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
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Ya existe un workspace con el mismo GID para este usuario"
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
   *                   type: object
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const data = httpContext.request.all()
      const payload = await createWorkspaceValidator.validate(data)

      const workspace: Workspace = {
        name: payload.name,
        workspaceGid: payload.workspaceGid,
        userId: user!.id
      }

      const createdWorkspace = await this.createWorkspaceUseCase.execute(workspace)
      httpContext.response.created(createdWorkspace)
    } catch (error) {
      if (error.code === 'E_VALIDATION_ERROR') {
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
