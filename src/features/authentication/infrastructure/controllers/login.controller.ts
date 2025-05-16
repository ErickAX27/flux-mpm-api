import { LoginAuthenticationUsecase } from '../../application/login-authentication/login-authentication.usecase.js'
import { ILoginAuthenticationDTO } from '../../application/login-authentication/login-authentication.dto.js'
import { AuthenticationEntity } from '../../domain/entities/authentication.entity.js'
import { LoginAPIRepository } from '../repositories/login-api/login-api.repository.js'

/**
 * Controlador para la autenticación de usuarios
 * @class LoginController
 */
export class LoginController {
  private loginAuthentication: LoginAuthenticationUsecase

  /**
   * Constructor del controlador de autenticación.
   * <br />
   * - Inicia sesión y almacena las credenciales del usuario en el almacenamiento local si la autenticación es exitosa.
   */
  constructor() {
    const loginAPIRepository = new LoginAPIRepository()
    this.loginAuthentication = new LoginAuthenticationUsecase(loginAPIRepository)
  }

  /**
   * Procesa la solicitud de inicio de sesión de un usuario.
   * <br />
   * - Inicia sesión y almacena las credenciales del usuario en el almacenamiento local si la autenticación es exitosa.
   * @param {IAuthenticationLoginDTO} authenticationLoginDTO - Objeto con las credenciales (email y password) del usuario
   * @param loginAuthenticationDTO - Objeto con las credenciales (email y password) del usuario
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
}
