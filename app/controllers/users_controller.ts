import type { HttpContext } from '@adonisjs/core/http'

/**
 * @swagger
 * tags:
 *   name: Usuarios
 *   description: Endpoints para la gestión de usuarios
 */
export default class UsersController {
  /**
   * @swagger
   * /api/users:
   *   get:
   *     tags: [Usuarios]
   *     summary: Listar usuarios
   *     description: Obtiene la lista de usuarios
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de usuarios obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: object
   *                 properties:
   *                   id:
   *                     type: number
   *                   email:
   *                     type: string
   *                   name:
   *                     type: string
   *       401:
   *         description: No autorizado
   */
  async index({}: HttpContext) {
    // console.log('Hello World User API')
    return 'Hello World User API'
  }

  // /**
  //  * Handle form submission for the create action
  //  */
  // async store({ request }: HttpContext) {}

  // /**
  //  * Show individual record
  //  */
  // async show({ params }: HttpContext) {}

  // /**
  //  * Handle form submission for the edit action
  //  */
  // async update({ params, request }: HttpContext) {}

  // /**
  //  * Delete record
  //  */
  // async destroy({ params }: HttpContext) {}
}
