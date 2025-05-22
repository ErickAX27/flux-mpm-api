import { LoginAuthenticationUsecase } from '../../application/login-authentication/login-authentication.usecase.js'
import { LogoutAuthenticationUsecase } from '../../application/logout-authentication/logout-authentication.usecase.js'
import { GetCurrentUserUsecase } from '../../application/get-current-user/get-current-user.usecase.js'
import { ILoginAuthenticationDTO } from '../../application/login-authentication/login-authentication.dto.js'
import { AuthenticationEntity } from '../../domain/entities/authentication.entity.js'
import { LoginAPIRepository } from '../repositories/login-api/login-api.repository.js'
import type { HttpContext } from '@adonisjs/core/http'

/**
 * Controlador para la autenticación de usuarios
 * @class LoginController
 */
export class LoginController {
  private loginAuthentication: LoginAuthenticationUsecase
  private logoutAuthentication: LogoutAuthenticationUsecase
  private getCurrentUser: GetCurrentUserUsecase

  /**
   * Constructor del controlador de autenticación.
   * <br />
   * - Inicia sesión y almacena las credenciales del usuario en el almacenamiento local si la autenticación es exitosa.
   */
  constructor() {
    const loginAPIRepository = new LoginAPIRepository()
    this.loginAuthentication = new LoginAuthenticationUsecase(loginAPIRepository)
    this.logoutAuthentication = new LogoutAuthenticationUsecase(loginAPIRepository)
    this.getCurrentUser = new GetCurrentUserUsecase(loginAPIRepository)
  }

  /**
   * Procesa la solicitud de inicio de sesión de un usuario.
   * <br />
   * - Inicia sesión y almacena las credenciales del usuario en el almacenamiento local si la autenticación es exitosa.
   * @param {ILoginAuthenticationDTO} loginAuthenticationDTO - Objeto con las credenciales (email y password) del usuario
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos de la sesión
   * @throws { RequiredAllFieldsException } si no se proporcionan las credenciales
   * @throws { RequiredFieldException } si algún campo de las credenciales está vacío
   * @throws { InvalidFieldFormatException } si algún campo de las credenciales tiene formato inválido
   * @throws { Error } si hay problemas de conexión con la API
   */
  async login(loginAuthenticationDTO: ILoginAuthenticationDTO): Promise<AuthenticationEntity> {
    try {
      const authentication = new AuthenticationEntity({
        loginCredentials: {
          email: loginAuthenticationDTO.email,
          password: loginAuthenticationDTO.password
        }
      })

      const authenticationResult = await this.loginAuthentication.run(authentication)

      if (!authenticationResult || !authenticationResult.props.authState?.isAuthenticated) {
        throw new Error('No se pudo iniciar sesión')
      }

      return authenticationResult
    } catch (error) {
      throw error
    }
  }

  /**
   * Procesa la solicitud de cierre de sesión de un usuario.
   * @param {HttpContext} httpContext - Contexto HTTP que contiene el objeto auth
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   * @throws { Error } si hay problemas de conexión con la API
   */
  async logout(httpContext: HttpContext): Promise<void> {
    try {
      await this.logoutAuthentication.run(httpContext)
    } catch (error) {
      throw error
    }
  }

  /**
   * Obtiene la información del usuario actual.
   * @param {HttpContext} httpContext - Contexto HTTP que contiene el objeto auth
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos del usuario
   * @throws { Error } si hay problemas de conexión con la API
   */
  async getCurrentUserInfo(httpContext: HttpContext): Promise<AuthenticationEntity> {
    try {
      return await this.getCurrentUser.run(httpContext)
    } catch (error) {
      throw error
    }
  }
}
