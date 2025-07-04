import { HttpContext } from '@adonisjs/core/http'
import { DeleteTaskUseCase } from '../../application/delete-task/delete-task.use-case.js'
import { DeleteTaskRepository } from '../repositories/delete-task.repository.js'
import { TaskCategoryRepository } from '../repositories/task-category.repository.js'

/**
 * Controlador para la eliminación de tareas
 * Permite eliminar una tarea y sus relaciones con categorías.
 * @swagger
 * /api/v1/tasks/{id}:
 *   delete:
 *     tags:
 *       - Tasks
 *     summary: Eliminar una tarea
 *     description: Elimina una tarea y sus relaciones con categorías.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Tarea eliminada exitosamente
 *       404:
 *         description: Tarea no encontrada
 */
export default class DeleteTaskController {
  private readonly useCase: DeleteTaskUseCase
  /**
   * Inicializa el controlador con el caso de uso correspondiente
   */
  constructor() {
    this.useCase = new DeleteTaskUseCase(new DeleteTaskRepository(), new TaskCategoryRepository())
  }
  /**
   * Maneja la petición HTTP para eliminar una tarea
   * @param httpContext - Contexto HTTP de AdonisJS
   */
  async handle(httpContext: HttpContext): Promise<void> {
    const id = httpContext.request.param('id')
    const result = await this.useCase.execute(Number(id))
    if (result) {
      httpContext.response.noContent()
    } else {
      httpContext.response.notFound({ error: 'Tarea no encontrada' })
    }
  }
}
