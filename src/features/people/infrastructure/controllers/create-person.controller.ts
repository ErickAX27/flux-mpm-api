import { HttpContext } from '@adonisjs/core/http'
import { CreatePersonUseCase } from '../../application/create-person/create-person.use-case.js'
import { PersonRepository } from '../repositories/create-person.repository.js'
import { Person } from '../../domain/interfaces/person.interface.js'
import { createPersonValidator } from '#validators/person'
import { errors } from '@vinejs/vine'
import { DateTime } from 'luxon'

/**
 * Controlador para la creación de personas
 * Maneja las solicitudes HTTP relacionadas con la creación de personas
 */
export default class CreatePersonController {
  private readonly personRepository: PersonRepository
  private readonly createPersonUseCase: CreatePersonUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.personRepository = new PersonRepository()
    this.createPersonUseCase = new CreatePersonUseCase(this.personRepository)
  }

  /**
   * Maneja la solicitud de creación de una persona
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la persona creada o error
   * @swagger
   * /api/v1/people:
   *   post:
   *     tags:
   *       - People
   *     summary: Crear una nueva persona
   *     description: Crea una nueva persona en el sistema
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - firstName
   *               - lastName
   *               - phone
   *               - personal_email
   *               - birthdate
   *             properties:
   *               firstName:
   *                 type: string
   *                 description: Nombre de la persona
   *                 example: "Juan"
   *               lastName:
   *                 type: string
   *                 description: Apellido paterno
   *                 example: "Pérez"
   *               secondLastName:
   *                 type: string
   *                 description: Apellido materno
   *                 example: "García"
   *               curp:
   *                 type: string
   *                 description: CURP de la persona
   *                 example: "PEGJ123456HDFABC01"
   *               rfc:
   *                 type: string
   *                 description: RFC de la persona
   *                 example: "PEGJ123456ABC"
   *               phone:
   *                 type: number
   *                 description: Número de teléfono
   *                 example: 5512345678
   *               personal_email:
   *                 type: string
   *                 format: email
   *                 description: Correo electrónico personal
   *                 example: "juan.perez@example.com"
   *               birthdate:
   *                 type: string
   *                 format: date
   *                 description: Fecha de nacimiento
   *                 example: "1990-01-01"
   *     responses:
   *       201:
   *         description: Persona creada exitosamente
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
   *                   example: "2024-03-20T10:00:00Z"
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
   *       409:
   *         description: Conflicto - Ya existe una persona con el mismo CURP o RFC
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const data = httpContext.request.all()
      const payload = await createPersonValidator.validate(data)

      const person: Person = {
        firstName: payload.firstName,
        lastName: payload.lastName,
        secondLastName: payload.secondLastName,
        curp: payload.curp,
        rfc: payload.rfc,
        phone: payload.phone,
        personalEmail: payload.personalEmail,
        birthDate: DateTime.fromJSDate(payload.birthdate)
      }

      const newPerson = await this.createPersonUseCase.execute(person)
      httpContext.response.created(newPerson)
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
