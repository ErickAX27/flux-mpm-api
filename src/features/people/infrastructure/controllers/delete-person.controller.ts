import { HttpContext } from '@adonisjs/core/http'
import { DeletePersonUseCase } from '../../application/delete-person/delete-person.use-case.js'
import { PersonRepository as DeletePersonRepository } from '../repositories/delete-person.repository.js'
import { PersonRepository as ReadPersonRepository } from '../repositories/read-person.repository.js'

/**
 * Controlador para la eliminación de personas
 * Maneja las solicitudes HTTP relacionadas con la eliminación de personas
 */
export default class DeletePersonController {
  private readonly deletePersonRepository: DeletePersonRepository
  private readonly readPersonRepository: ReadPersonRepository
  private readonly deletePersonUseCase: DeletePersonUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el caso de uso
   */
  constructor() {
    this.deletePersonRepository = new DeletePersonRepository()
    this.readPersonRepository = new ReadPersonRepository()
    this.deletePersonUseCase = new DeletePersonUseCase(
      this.deletePersonRepository,
      this.readPersonRepository
    )
  }

  /**
   * Maneja la solicitud de eliminación de una persona
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP sin contenido (204) o error
   * @swagger
   * /api/v1/people/{id}:
   *   delete:
   *     tags:
   *       - People
   *     summary: Eliminar una persona (soft delete)
   *     description: Realiza una eliminación lógica (soft delete) de una persona. La persona no se elimina físicamente de la base de datos, solo se marca como eliminada.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la persona a eliminar
   *         example: 1
   *     responses:
   *       204:
   *         description: Persona eliminada exitosamente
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
   *         description: Persona no encontrada
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      await this.deletePersonUseCase.execute(httpContext.params.id)
      httpContext.response.noContent()
    } catch (error) {
      if (error.message === 'La persona no existe') {
        httpContext.response.notFound({ error: error.message })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }
}
