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
