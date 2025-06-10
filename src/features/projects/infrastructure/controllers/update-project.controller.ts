import { HttpContext } from '@adonisjs/core/http'
import { UpdateProjectUseCase } from '../../application/update-project/update-project.use-case.js'
import { ProjectRepository } from '../repositories/update-project.repository.js'
import { updateProjectValidator } from '#validators/project'
import { errors } from '@vinejs/vine'

/**
 * Controlador para la actualización de proyectos
 * Maneja las solicitudes HTTP relacionadas con la actualización de proyectos
 */
export default class UpdateProjectController {
  private readonly projectRepository: ProjectRepository
  private readonly updateProjectUseCase: UpdateProjectUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.projectRepository = new ProjectRepository()
    this.updateProjectUseCase = new UpdateProjectUseCase(this.projectRepository)
  }

  /**
   * Maneja la solicitud de actualización de un proyecto
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con el proyecto actualizado o error
   * @swagger
   * /api/v1/projects/{id}:
   *   put:
   *     tags:
   *       - Projects
   *     summary: Actualizar un proyecto
   *     description: Actualiza los datos de un proyecto existente. Todos los campos son opcionales excepto el ID del proyecto.
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del proyecto a actualizar
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nuevo nombre del proyecto
   *                 example: "Proyecto Actualizado"
   *               photo:
   *                 type: string
   *                 description: Nueva URL de la foto del proyecto
   *                 example: "https://ejemplo.com/nueva-foto.jpg"
   *               description:
   *                 type: string
   *                 description: Nueva descripción del proyecto
   *                 example: "Descripción actualizada del proyecto"
   *               status:
   *                 type: string
   *                 description: Nuevo estado del proyecto
   *                 enum: [analysis, active, pause, finished, cancelled]
   *                 example: "active"
   *               personId:
   *                 type: number
   *                 description: Nuevo ID de la persona asignada
   *                 example: 2
   *     responses:
   *       200:
   *         description: Proyecto actualizado exitosamente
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
   *                   example: "Proyecto Actualizado"
   *                 code:
   *                   type: string
   *                   description: Código único del proyecto
   *                   example: "24PDW001001"
   *                 uuid:
   *                   type: string
   *                   description: Token único del proyecto
   *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   *                 photo:
   *                   type: string
   *                   example: "https://ejemplo.com/nueva-foto.jpg"
   *                 description:
   *                   type: string
   *                   example: "Descripción actualizada del proyecto"
   *                 status:
   *                   type: string
   *                   example: "active"
   *                 personId:
   *                   type: number
   *                   example: 2
   *                 userId:
   *                   type: number
   *                   description: ID del usuario que creó el proyecto
   *                   example: 1
   *                 createdAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T10:00:00Z"
   *                 updatedAt:
   *                   type: string
   *                   format: date-time
   *                   example: "2024-03-20T11:00:00Z"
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
   *       409:
   *         description: Conflicto - Ya existe un proyecto con el mismo nombre
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const data = httpContext.request.all()
      const payload = await updateProjectValidator.validate(data)
      const project = await this.updateProjectUseCase.execute(httpContext.params.id, payload)
      httpContext.response.ok(project)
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
