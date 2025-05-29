import type { HttpContext } from '@adonisjs/core/http'
import { LoginController } from '../../src/features/authentication/infrastructure/controllers/login/login.controller.js'
import { GetCurrentUserController } from '../../src/features/authentication/infrastructure/controllers/get-current-user/get-current-user.controller.js'
import { ILoginAuthenticationDTO } from '../../src/features/authentication/application/login-authentication/login-authentication.dto.js'
import { IAuthUser } from '../../src/features/authentication/domain/types/user.interface.js'
import { LogoutController } from '../../src/features/authentication/infrastructure/controllers/logout/logout.controller.js'
import { PasswordRecoveryController } from '../../src/features/authentication/infrastructure/controllers/password-recovery/password-recovery.controller.js'
import { UpdatePasswordController } from '../../src/features/authentication/infrastructure/controllers/update-password/update-password.controller.js'
import { PasswordRecoveryRepository } from '../../src/features/authentication/infrastructure/repositories/password-recovery/password-recovery.repository.js'
import { EmailService } from '../../src/features/authentication/infrastructure/services/email.service.js'

/**
 * @swagger
 * tags:
 *   name: Autenticación
 *   description: Endpoints para la gestión de autenticación y autorización
 */
export default class AuthController {
  private loginController: LoginController
  private logoutController: LogoutController
  private getCurrentUserController: GetCurrentUserController
  private passwordRecoveryController: PasswordRecoveryController
  private updatePasswordController: UpdatePasswordController

  constructor() {
    const userRepository = new PasswordRecoveryRepository()
    const emailService = new EmailService()

    this.loginController = new LoginController()
    this.logoutController = new LogoutController()
    this.getCurrentUserController = new GetCurrentUserController()
    this.passwordRecoveryController = new PasswordRecoveryController(userRepository, emailService)
    this.updatePasswordController = new UpdatePasswordController(userRepository)
  }

  /**
   * @swagger
   * /api/v1/auth/login:
   *   post:
   *     tags: [Autenticación]
   *     summary: Iniciar sesión
   *     description: Autentica a un usuario y devuelve un token JWT para acceder a los recursos protegidos
   *     operationId: login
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
   *                 example: usuario@flux.com
   *                 description: Correo electrónico del usuario
   *               password:
   *                 type: string
   *                 format: password
   *                 example: "********"
   *                 description: Contraseña del usuario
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
   *                   description: Token JWT para autenticación
   *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   *       401:
   *         description: Credenciales inválidas
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async login({ request, response }: HttpContext) {
    try {
      const loginCredentials: ILoginAuthenticationDTO = {
        email: request.input('email'),
        password: request.input('password')
      }
      const result = await this.loginController.login(loginCredentials)
      return response.status(200).json(result)
    } catch (error) {
      return response.status(401).json({
        mensaje: error instanceof Error ? error.message : 'Error al iniciar sesión',
        codigo: 'AUTH_001'
      })
    }
  }

  /**
   * @swagger
   * /api/v1/auth/logout:
   *   delete:
   *     tags: [Autenticación]
   *     summary: Cerrar sesión
   *     description: Invalida el token JWT actual y cierra la sesión del usuario
   *     operationId: logout
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Sesión cerrada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 mensaje:
   *                   type: string
   *                   example: "Sesión cerrada exitosamente"
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async logout(httpContext: HttpContext) {
    const tokenuser = await httpContext.auth.use('api').authenticate()
    const iuser: IAuthUser = {
      id: tokenuser?.id || 0,
      token: httpContext.request.header('authorization') || ''
    }
    try {
      await this.logoutController.logout(iuser)
      return httpContext.response.status(200).json({ mensaje: 'Sesión cerrada exitosamente' })
    } catch (error) {
      return httpContext.response.status(500).json({
        mensaje: error instanceof Error ? error.message : 'Error al cerrar sesión',
        codigo: 'AUTH_002'
      })
    }
  }

  /**
   * @swagger
   * /api/v1/auth/me:
   *   get:
   *     tags: [Autenticación]
   *     summary: Obtener información del usuario actual
   *     description: Devuelve la información del usuario autenticado basado en el token JWT
   *     operationId: getCurrentUser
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
   *                   example: 1
   *                   description: ID único del usuario
   *                 email:
   *                   type: string
   *                   format: email
   *                   example: usuario@flux.com
   *                   description: Correo electrónico del usuario
   *                 name:
   *                   type: string
   *                   example: "Juan Pérez"
   *                   description: Nombre completo del usuario
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async getCurrentUser(httpContext: HttpContext) {
    const tokenuser = await httpContext.auth.use('api').authenticate()
    const user: IAuthUser = {
      id: tokenuser?.id || 0,
      token: httpContext.request.header('authorization') || ''
    }
    try {
      const userInfo = await this.getCurrentUserController.getCurrentUserInfo(user)
      return httpContext.response.status(200).json(userInfo)
    } catch (error) {
      return httpContext.response.status(401).json({
        mensaje:
          error instanceof Error ? error.message : 'Error al obtener información del usuario',
        codigo: 'AUTH_003'
      })
    }
  }

  /**
   * @swagger
   * /api/v1/auth/pass-recovery:
   *   post:
   *     tags: [Autenticación]
   *     summary: Solicitar recuperación de contraseña
   *     description: Envía un correo electrónico con un enlace para restablecer la contraseña. El enlace expirará en 5 minutos.
   *     operationId: requestPasswordRecovery
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *             properties:
   *               email:
   *                 type: string
   *                 format: email
   *                 example: usuario@flux.com
   *                 description: Correo electrónico del usuario
   *     responses:
   *       200:
   *         description: Correo de recuperación enviado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Se ha enviado un correo con las instrucciones para recuperar tu contraseña"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ValidationError'
   *       404:
   *         description: Usuario no encontrado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async requestPasswordRecovery({ request, response }: HttpContext) {
    try {
      const result = await this.passwordRecoveryController.requestPasswordRecovery({
        email: request.input('email')
      })
      return response.status(200).json(result)
    } catch (error) {
      return response.status(404).json({
        mensaje: error instanceof Error ? error.message : 'Error al procesar la solicitud',
        codigo: 'AUTH_004'
      })
    }
  }

  /**
   * @swagger
   * /api/v1/auth/update-password:
   *   post:
   *     tags: [Autenticación]
   *     summary: Actualizar contraseña
   *     description: Actualiza la contraseña del usuario usando el token de recuperación. El token debe ser válido y no haber expirado.
   *     operationId: updatePassword
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - newPassword
   *               - confirmPassword
   *             properties:
   *               newPassword:
   *                 type: string
   *                 format: password
   *                 minLength: 8
   *                 description: Nueva contraseña (mínimo 8 caracteres)
   *                 example: "NuevaContraseña123!"
   *               confirmPassword:
   *                 type: string
   *                 format: password
   *                 description: Confirmación de la nueva contraseña
   *                 example: "NuevaContraseña123!"
   *     responses:
   *       200:
   *         description: Contraseña actualizada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Contraseña actualizada exitosamente"
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               oneOf:
   *                 - $ref: '#/components/schemas/ValidationError'
   *                 - type: object
   *                   properties:
   *                     mensaje:
   *                       type: string
   *                       example: "Las contraseñas no coinciden"
   *       401:
   *         description: Token inválido o expirado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       500:
   *         description: Error interno del servidor
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async updatePassword(httpContext: HttpContext) {
    try {
      const tokenuser = await httpContext.auth.use('api').authenticate()
      const result = await this.updatePasswordController.updatePassword({
        tokenId: tokenuser?.id || 0,
        newPassword: httpContext.request.input('newPassword'),
        confirmPassword: httpContext.request.input('confirmPassword')
      })
      return httpContext.response.status(200).json(result)
    } catch (error) {
      return httpContext.response.status(401).json({
        mensaje: error instanceof Error ? error.message : 'Error al actualizar la contraseña',
        codigo: 'AUTH_005'
      })
    }
  }
}
