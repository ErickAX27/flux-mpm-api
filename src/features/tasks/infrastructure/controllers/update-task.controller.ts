import { HttpContext } from '@adonisjs/core/http'
import { UpdateTaskUseCase } from '../../application/update-task/update-task.use-case.js'
import { UpdateTaskRepository } from '../repositories/update-task.repository.js'
import { updateTaskValidator } from '#validators/task'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la actualización de tareas
 * Permite actualizar los datos de una tarea y sus categorías asociadas.
 * @swagger
 * /api/v1/tasks/{id}:
 *   put:
 *     tags:
 *       - Tasks
 *     summary: Actualizar una tarea
 *     description: Actualiza los datos de una tarea y sus categorías asociadas.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateTask'
 *     responses:
 *       200:
 *         description: Tarea actualizada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: Error en la solicitud
 *       422:
 *         description: Error de validación
 */
export default class UpdateTaskController {
  private readonly useCase: UpdateTaskUseCase
  /**
   * Inicializa el controlador con el caso de uso correspondiente
   */
  constructor() {
    this.useCase = new UpdateTaskUseCase(new UpdateTaskRepository())
  }
  /**
   * Maneja la petición HTTP para actualizar una tarea
   * @param httpContext - Contexto HTTP de AdonisJS
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const id = httpContext.request.param('id')
      const data = httpContext.request.all()
      const payload = await updateTaskValidator.validate(data)
      const task = await this.useCase.execute(Number(id), payload)
      httpContext.response.ok(task)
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
