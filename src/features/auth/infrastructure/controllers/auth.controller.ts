import { AuthApiRepository } from '../repositories/auth-api.repository.js'
import { AuthLoginUseCase } from '../../application/auth-login/auth-login.usecase.js'
import { AuthLogoutUseCase } from '../../application/auth-logout/auth-logout.usecase.js'
import { AuthCurrentUserUseCase } from '../../application/auth-current-user/auth-current-user.usecase.js'
import { AuthEntity } from '../../domain/entities/auth.entity.js'

/**
 * Controlador de autenticación
 * Maneja las operaciones de autenticación y coordina la comunicación entre la capa de aplicación y la infraestructura
 */
export class AuthController {
  private readonly repository: AuthApiRepository
  private readonly authLoginUseCase: AuthLoginUseCase
  private readonly authLogoutUseCase: AuthLogoutUseCase
  private readonly authCurrentUserUseCase: AuthCurrentUserUseCase

  /**
   * Constructor del controlador de autenticación
   * Inicializa el repositorio y los casos de uso necesarios
   */
  constructor() {
    this.repository = new AuthApiRepository()
    this.authLoginUseCase = new AuthLoginUseCase(this.repository)
    this.authLogoutUseCase = new AuthLogoutUseCase(this.repository)
    this.authCurrentUserUseCase = new AuthCurrentUserUseCase(this.repository)
  }

  /**
   * Realiza el proceso de inicio de sesión
   * @param {string} email Correo electrónico del usuario
   * @param {string} password Contraseña del usuario
   * @returns {Promise<AuthEntity>} Promesa con la entidad de autenticación tras el inicio de sesión
   */
  public async login(email: string, password: string): Promise<AuthEntity> {
    const credentials = { email, password }
    const authEntity = new AuthEntity({ credentials })
    const newAuthEntity = await this.authLoginUseCase.run(authEntity)

    return newAuthEntity
  }

  /**
   * Realiza el proceso de cierre de sesión
   * @returns {Promise<void>} Promesa que se resuelve cuando el cierre de sesión se completa
   */
  public async logout(): Promise<void> {
    await this.authLogoutUseCase.run()
  }

  /**
   * Obtiene el usuario actualmente autenticado
   * @returns {Promise<AuthEntity | null>} Promesa con la entidad de autenticación del usuario actual o null si no hay usuario autenticado
   */
  public async getCurrentUser(): Promise<AuthEntity | null> {
    const currentUser = await this.authCurrentUserUseCase.run()
    return currentUser
  }
}
