/**
 * Controlador para leer usuarios en el sistema FLUX.
 * Permite obtener todos los usuarios o uno por ID.
 *
 * @module ReadUserController
 */
import type { HttpContext } from '@adonisjs/core/http'
import { ReadUserUseCase } from '../../application/read-user/read-user.use-case.js'

/**
 *
 */
export default class ReadUserController {
  private readonly readUserUseCase: ReadUserUseCase

  /**
   * Inicializa el controlador con su caso de uso y repositorio.
   */
  constructor() {
    this.readUserUseCase = new ReadUserUseCase()
  }

  /**
   * Obtiene todos los usuarios registrados.
   * @swagger
   * /users:
   *   get:
   *     summary: Obtiene todos los usuarios registrados
   *     tags:
   *       - Usuarios
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de usuarios
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/User'
   *
   * @param {Object} ctx Contexto HTTP de AdonisJS
   * @param {Object} ctx.response Objeto de respuesta HTTP
   * @returns {Promise<void>} Retorna la respuesta HTTP con la lista de usuarios
   */
  async index({ response }: HttpContext): Promise<void> {
    const users = await this.readUserUseCase.findAll()
    return response.ok(users)
  }

  /**
   * Obtiene un usuario por su ID.
   * @swagger
   * /api/v1/users/{id}:
   *   get:
   *     summary: Obtiene un usuario por su ID
   *     tags:
   *       - Usuarios
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del usuario
   *     responses:
   *       200:
   *         description: Usuario encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/User'
   *       404:
   *         description: Usuario no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: Usuario no encontrado
   *
   * @param {Object} ctx Contexto HTTP de AdonisJS
   * @param {Object} ctx.params Parámetros de la ruta
   * @param {Object} ctx.response Objeto de respuesta HTTP
   * @returns {Promise<void>} Retorna la respuesta HTTP con el usuario encontrado o error 404
   */
  async show({ params, response }: HttpContext): Promise<void> {
    const user = await this.readUserUseCase.findById(params.id)
    if (!user) {
      return response.notFound({ error: 'Usuario no encontrado' })
    }
    return response.ok(user)
  }
}
