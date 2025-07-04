import { HttpContext } from '@adonisjs/core/http'
import { ReadTaskUseCase } from '../../application/read-task/read-task.use-case.js'
import { ReadTaskRepository } from '../repositories/read-task.repository.js'

/**
 * Controlador para la lectura de tareas
 * Permite listar tareas y obtener el detalle de una tarea por ID.
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: Listar tareas
 *     description: Lista todas las tareas, permite filtrar por objectiveId.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: objectiveId
 *         schema:
 *           type: integer
 *         description: Filtrar por ID de objetivo
 *     responses:
 *       200:
 *         description: Lista de tareas
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 * /api/v1/tasks/{id}:
 *   get:
 *     tags:
 *       - Tasks
 *     summary: Obtener detalle de tarea
 *     description: Obtiene el detalle de una tarea por su ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalle de la tarea
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       404:
 *         description: Tarea no encontrada
 */
export default class ReadTaskController {
  private readonly useCase: ReadTaskUseCase
  /**
   * Inicializa el controlador con el caso de uso correspondiente
   */
  constructor() {
    this.useCase = new ReadTaskUseCase(new ReadTaskRepository())
  }
  /**
   * Lista todas las tareas, permite filtrar por objectiveId
   * @param httpContext - Contexto HTTP de AdonisJS
   */
  async index(httpContext: HttpContext): Promise<void> {
    const objectiveId = httpContext.request.input('objectiveId')
    const tasks = await this.useCase.list(objectiveId)
    httpContext.response.ok(tasks)
  }
  /**
   * Obtiene el detalle de una tarea por su ID
   * @param httpContext - Contexto HTTP de AdonisJS
   */
  async show(httpContext: HttpContext): Promise<void> {
    const id = httpContext.request.param('id')
    const task = await this.useCase.detail(Number(id))
    if (task) {
      httpContext.response.ok(task)
    } else {
      httpContext.response.notFound({ error: 'Tarea no encontrada' })
    }
  }
}
