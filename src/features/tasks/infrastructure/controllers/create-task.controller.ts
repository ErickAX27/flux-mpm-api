import { HttpContext } from '@adonisjs/core/http'
import { CreateTaskUseCase } from '../../application/create-task/create-task.use-case.js'
import { TaskRepository } from '../repositories/create-task.repository.js'
import { CategoryRepository } from '../repositories/category.repository.js'
import { TaskCategoryRepository } from '../repositories/task-category.repository.js'
import { createTaskValidator } from '#validators/task'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la creación de tareas
 * Permite crear una nueva tarea y asociarla a categorías.
 * @swagger
 * /api/v1/tasks:
 *   post:
 *     tags:
 *       - Tasks
 *     summary: Crear una nueva tarea
 *     description: Crea una nueva tarea y la asocia a categorías.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateTask'
 *     responses:
 *       201:
 *         description: Tarea creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: Error en la solicitud
 *       422:
 *         description: Error de validación
 */
export default class CreateTaskController {
  private readonly useCase: CreateTaskUseCase
  /**
   * Inicializa el controlador con el caso de uso correspondiente
   */
  constructor() {
    this.useCase = new CreateTaskUseCase(
      new TaskRepository(),
      new CategoryRepository(),
      new TaskCategoryRepository()
    )
  }
  /**
   * Maneja la petición HTTP para crear una tarea
   * @param httpContext - Contexto HTTP de AdonisJS
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const data = httpContext.request.all()
      const payload = await createTaskValidator.validate(data)
      // payload.startDate = DateTime.fromJSDate(payload.startDate) // No tocar tipos
      // payload.endDate = DateTime.fromJSDate(payload.endDate!) // No tocar tipos
      const task = await this.useCase.execute(payload)
      httpContext.response.created(task)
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
