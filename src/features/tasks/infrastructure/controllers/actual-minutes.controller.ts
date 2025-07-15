import { HttpContext } from '@adonisjs/core/http'
import { GetActualMinutesUseCase } from '../../application/get-actual-minutes.use-case.js'
import { UpdateActualMinutesUseCase } from '../../application/update-actual-minutes.use-case.js'
import { ReadTaskRepository } from '../repositories/read-task.repository.js'
import { UpdateTaskRepository } from '../repositories/update-task.repository.js'

/**
 * Controlador para exponer los endpoints de obtención y actualización de actualMinutes de una tarea.
 */
export default class ActualMinutesController {
  private readonly getUseCase: GetActualMinutesUseCase
  private readonly updateUseCase: UpdateActualMinutesUseCase

  /**
   * Inicializa el controlador con los casos de uso correspondientes.
   */
  constructor() {
    this.getUseCase = new GetActualMinutesUseCase(new ReadTaskRepository())
    this.updateUseCase = new UpdateActualMinutesUseCase(new UpdateTaskRepository())
  }

  /**
   * Obtiene los minutos reales (actualMinutes) de una tarea por su ID.
   * @param httpContext Contexto HTTP de AdonisJS
   * @swagger
   * /api/v1/tasks/{id}/actual-minutes:
   *   get:
   *     tags:
   *       - Tasks
   *     summary: Obtener los minutos reales (actualMinutes) de una tarea
   *     description: Obtiene el valor de actualMinutes de una tarea por su ID.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la tarea
   *     responses:
   *       200:
   *         description: Minutos reales de la tarea
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 actualMinutes:
   *                   type: number
   *                   nullable: true
   *                   description: Minutos reales registrados para la tarea
   *                   example: 120
   *       404:
   *         description: Tarea no encontrada
   */
  async show(httpContext: HttpContext): Promise<void> {
    const id = httpContext.request.param('id')
    const result = await this.getUseCase.execute(Number(id))
    if (result) {
      httpContext.response.ok(result)
    } else {
      httpContext.response.notFound({ error: 'Tarea no encontrada' })
    }
  }

  /**
   * Actualiza los minutos reales (actualMinutes) de una tarea por su ID.
   * @param httpContext Contexto HTTP de AdonisJS
   * @swagger
   * /api/v1/tasks/{id}/actual-minutes:
   *   put:
   *     tags:
   *       - Tasks
   *     summary: Actualizar los minutos reales (actualMinutes) de una tarea
   *     description: Actualiza el valor de actualMinutes de una tarea por su ID.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la tarea
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               actualMinutes:
   *                 type: number
   *                 description: Nuevo valor de minutos reales
   *                 example: 150
   *     responses:
   *       200:
   *         description: Minutos reales actualizados
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 actualMinutes:
   *                   type: number
   *                   nullable: true
   *                   description: Minutos reales registrados para la tarea
   *                   example: 150
   *       400:
   *         description: Error en la solicitud (por ejemplo, actualMinutes no es un número)
   *       404:
   *         description: Tarea no encontrada
   */
  async update(httpContext: HttpContext): Promise<void> {
    const id = httpContext.request.param('id')
    const { actualMinutes } = httpContext.request.only(['actualMinutes'])
    if (typeof actualMinutes !== 'number') {
      httpContext.response.badRequest({ error: 'actualMinutes debe ser un número' })
      return
    }
    const result = await this.updateUseCase.execute(Number(id), actualMinutes)
    if (result) {
      httpContext.response.ok(result)
    } else {
      httpContext.response.notFound({ error: 'Tarea no encontrada' })
    }
  }
}
