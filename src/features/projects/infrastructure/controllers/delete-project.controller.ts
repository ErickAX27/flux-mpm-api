import { HttpContext } from '@adonisjs/core/http'
import { DeleteProjectUseCase } from '../../application/delete-project/delete-project.use-case.js'
import { ProjectRepository } from '../repositories/delete-project.repository.js'

/**
 * Controlador para la eliminación de proyectos
 * Maneja las solicitudes HTTP relacionadas con la eliminación de proyectos
 */
export default class DeleteProjectController {
  private readonly projectRepository: ProjectRepository
  private readonly deleteProjectUseCase: DeleteProjectUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    this.deleteProjectUseCase = new DeleteProjectUseCase(this.projectRepository)
  }

  /**
   * Maneja la solicitud de eliminación de un proyecto
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP sin contenido (204) o error (400)
   * @swagger
   * /api/v1/projects/{id}:
   *   delete:
   *     tags:
   *       - Projects
   *     summary: Eliminar un proyecto (soft delete)
   *     description: Realiza una eliminación lógica (soft delete) de un proyecto. El proyecto no se elimina físicamente de la base de datos, solo se marca como eliminado.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del proyecto a eliminar
   *         example: 1
   *     responses:
   *       204:
   *         description: Proyecto eliminado exitosamente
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
   *       404:
   *         description: Proyecto no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: No tiene permisos para eliminar este proyecto
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      await this.deleteProjectUseCase.execute(httpContext.params.id)
      httpContext.response.noContent()
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
