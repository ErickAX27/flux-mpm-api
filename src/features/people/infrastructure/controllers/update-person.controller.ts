import { HttpContext } from '@adonisjs/core/http'
import { UpdatePersonUseCase } from '../../application/update-person/update-person.use-case.js'
import { PersonRepository as UpdatePersonRepository } from '../repositories/update-person.repository.js'
import { PersonRepository as ReadPersonRepository } from '../repositories/read-person.repository.js'
import { Person } from '../../domain/interfaces/person.interface.js'
import { errors } from '@vinejs/vine'
import { updatePersonValidator } from '#validators/person'

/**
 * Controlador para la actualización de personas
 * Maneja las solicitudes HTTP relacionadas con la actualización de personas
 */
export default class UpdatePersonController {
  private readonly personRepository: UpdatePersonRepository
  private readonly readPersonRepository: ReadPersonRepository
  private readonly updatePersonUseCase: UpdatePersonUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y el caso de uso
   */
  constructor() {
    this.personRepository = new UpdatePersonRepository()
    this.readPersonRepository = new ReadPersonRepository()
    this.updatePersonUseCase = new UpdatePersonUseCase(
      this.personRepository,
      this.readPersonRepository
    )
  }

  /**
   * Maneja la solicitud de actualización de una persona
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la persona actualizada o error
   * @swagger
   * /api/v1/people/{id}:
   *   put:
   *     tags:
   *       - People
   *     summary: Actualizar una persona
   *     description: Actualiza los datos de una persona existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la persona a actualizar
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               firstName:
   *                 type: string
   *                 description: Nuevo nombre de la persona
   *                 example: "Juan"
   *               lastName:
   *                 type: string
   *                 description: Nuevo apellido paterno
   *                 example: "Pérez"
   *               secondLastName:
   *                 type: string
   *                 description: Nuevo apellido materno
   *                 example: "García"
   *               phone:
   *                 type: number
   *                 description: Nuevo número de teléfono
   *                 example: 5512345678
   *               personal_email:
   *                 type: string
   *                 format: email
   *                 description: Nuevo correo electrónico personal
   *                 example: "juan.perez@example.com"
   *     responses:
   *       200:
   *         description: Persona actualizada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                   example: 1
   *                 firstName:
   *                   type: string
   *                   example: "Juan"
   *                 lastName:
   *                   type: string
   *                   example: "Pérez"
   *                 secondLastName:
   *                   type: string
   *                   example: "García"
   *                 curp:
   *                   type: string
   *                   example: "PEGJ123456HDFABC01"
   *                 rfc:
   *                   type: string
   *                   example: "PEGJ123456ABC"
   *                 phone:
   *                   type: number
   *                   example: 5512345678
   *                 personalEmail:
   *                   type: string
   *                   example: "juan.perez@example.com"
   *                 birthDate:
   *                   type: string
   *                   format: date-time
   *                   example: "1990-01-01T00:00:00Z"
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
   *         description: Persona no encontrada
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const id = httpContext.request.param('id')
      const personData = httpContext.request.body()

      // Validación con VineJS
      const payload = await updatePersonValidator.validate(personData)

      const person: Partial<Person> = {
        firstName: payload.firstName,
        lastName: payload.lastName,
        secondLastName: payload.secondLastName,
        phone: payload.phone,
        personalEmail: payload.personalEmail
      }

      const updatedPerson = await this.updatePersonUseCase.execute(Number(id), person)
      httpContext.response.ok(updatedPerson)
    } catch (error) {
      if (error instanceof errors.E_VALIDATION_ERROR) {
        httpContext.response.status(422).send({
          status: 422,
          code: 'VALIDATION_ERROR',
          message: 'Entidad no procesable',
          errors: error.messages
        })
      } else if (error.message === 'La persona no existe') {
        httpContext.response.notFound({
          error: error.message
        })
      } else {
        httpContext.response.badRequest({
          error: error.message
        })
      }
    }
  }
}
