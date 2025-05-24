import type { HttpContext } from '@adonisjs/core/http'
import { LoginController } from '../../src/features/authentication/infrastructure/controllers/login.controller.js'
import { ILoginAuthenticationDTO } from '../../src/features/authentication/application/login-authentication/login-authentication.dto.js'

/**
 * @swagger
 * tags:
 *   name: Autenticación
 *   description: Endpoints para la gestión de autenticación
 */
export default class AuthController {
  private loginController: LoginController

  constructor() {
    this.loginController = new LoginController()
  }

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     tags: [Autenticación]
   *     summary: Iniciar sesión
   *     description: Autentica a un usuario y devuelve un token JWT
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *             properties:
   *               email:
   *                 type: string
   *                 format: email
   *               password:
   *                 type: string
   *                 format: password
   *     responses:
   *       200:
   *         description: Login exitoso
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 token:
   *                   type: string
   *       401:
   *         description: Credenciales inválidas
   */
  async login({ request, response }: HttpContext) {
    try {
      const loginCredentials: ILoginAuthenticationDTO = {
        email: request.input('email'),
        password: request.input('password')
      }
      // const loginData: ILoginAuthenticationDTO = request.body()
      const result = await this.loginController.login(loginCredentials)
      return response.status(200).json(result)
    } catch (error) {
      return response.status(401).json({
        acceso: 'acceso denegado',
        mensaje: error instanceof Error ? error.message : 'Error al iniciar sesión'
      })
    }
  }

  /**
   * @swagger
   * /api/auth/logout:
   *   post:
   *     tags: [Autenticación]
   *     summary: Cerrar sesión
   *     description: Cierra la sesión del usuario actual
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Sesión cerrada exitosamente
   *       401:
   *         description: No autorizado
   */
  async logout({ response, auth, request, logger, containerResolver, params }: HttpContext) {
    try {
      await this.loginController.logout({
        response,
        auth,
        request,
        logger,
        containerResolver,
        params
      } as HttpContext)
      return response.status(200).json({ mensaje: 'Sesión cerrada exitosamente' })
    } catch (error) {
      return response.status(500).json({
        mensaje: error instanceof Error ? error.message : 'Error al cerrar sesión'
      })
    }
  }

  /**
   * @swagger
   * /api/auth/me:
   *   get:
   *     tags: [Autenticación]
   *     summary: Obtener información del usuario actual
   *     description: Devuelve la información del usuario autenticado
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Información del usuario obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: number
   *                 email:
   *                   type: string
   *                 name:
   *                   type: string
   *       401:
   *         description: No autorizado
   */
  async getCurrentUser({
    response,
    auth,
    request,
    logger,
    containerResolver,
    params
  }: HttpContext) {
    try {
      const userInfo = await this.loginController.getCurrentUserInfo({
        response,
        auth,
        request,
        logger,
        containerResolver,
        params
      } as HttpContext)
      return response.status(200).json(userInfo)
    } catch (error) {
      return response.status(401).json({
        mensaje: error instanceof Error ? error.message : 'Error al obtener información del usuario'
      })
    }
  }
}
