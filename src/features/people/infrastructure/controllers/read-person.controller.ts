import { HttpContext } from '@adonisjs/core/http'
import { ReadPersonUseCase } from '../../application/read-person/read-person.use-case.js'
import { PersonRepository } from '../repositories/read-person.repository.js'

/**
 * Controlador para la lectura de personas
 * Maneja las solicitudes HTTP relacionadas con la obtención de personas
 */
export default class ReadPersonController {
  private readonly personRepository: PersonRepository
  private readonly readPersonUseCase: ReadPersonUseCase

  /**
   * Constructor del controlador
   * Inicializa el repositorio y el caso de uso
   */
  constructor() {
    this.personRepository = new PersonRepository()
    this.readPersonUseCase = new ReadPersonUseCase(this.personRepository)
  }

  /**
   * Maneja la solicitud para obtener todas las personas
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la lista de personas o error
   * @swagger
   * /api/v1/people:
   *   get:
   *     tags:
   *       - People
   *     summary: Obtener todas las personas
   *     description: Retorna una lista de todas las personas
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de personas obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: object
   *                 properties:
   *                   id:
   *                     type: number
   *                     example: 1
   *                   firstName:
   *                     type: string
   *                     example: "Juan"
   *                   lastName:
   *                     type: string
   *                     example: "Pérez"
   *                   secondLastName:
   *                     type: string
   *                     example: "García"
   *                   curp:
   *                     type: string
   *                     example: "PEGJ123456HDFABC01"
   *                   rfc:
   *                     type: string
   *                     example: "PEGJ123456ABC"
   *                   phone:
   *                     type: number
   *                     example: 5512345678
   *                   personalEmail:
   *                     type: string
   *                     example: "juan.perez@example.com"
   *                   birthDate:
   *                     type: string
   *                     format: date-time
   *                     example: "1990-01-01T00:00:00Z"
   *                   createdAt:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-03-20T10:00:00Z"
   *                   updatedAt:
   *                     type: string
   *                     format: date-time
   *                     example: "2024-03-20T10:00:00Z"
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async index(httpContext: HttpContext): Promise<void> {
    try {
      const people = await this.readPersonUseCase.findAll()
      httpContext.response.ok(people)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud para obtener una persona por ID
   * @param {HttpContext} httpContext - Contexto HTTP que contiene la solicitud y respuesta
   * @returns {Promise<void>} Respuesta HTTP con la persona encontrada o error
   * @swagger
   * /api/v1/people/{id}:
   *   get:
   *     tags:
   *       - People
   *     summary: Obtener una persona por ID
   *     description: Retorna los detalles de una persona específica por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la persona
   *         example: 1
   *     responses:
   *       200:
   *         description: Persona encontrada exitosamente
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
   *       404:
   *         description: Persona no encontrada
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
   */
  async show(httpContext: HttpContext): Promise<void> {
    try {
      const person = await this.readPersonUseCase.findById(httpContext.params.id)
      if (!person) {
        httpContext.response.notFound({ error: 'Persona no encontrada' })
        return
      }
      httpContext.response.ok(person)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
