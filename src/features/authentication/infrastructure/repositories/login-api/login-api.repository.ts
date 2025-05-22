import { AuthenticationEntity } from '../../../domain/entities/authentication.entity.js'
import { AuthenticationPorts } from '../../../domain/ports/authentication.ports.js'

import { RequiredFieldException } from '../../../../../shared/domain/exceptions/required-field.exception.js'
import { InvalidFieldFormatException } from '../../../../../shared/domain/exceptions/invalid-field-format.exception.js'
import { RequiredAllFieldsException } from '../../../../../shared/domain/exceptions/required-all-fields.exception.js'
// import { AuthenticationLocalStorageService } from '../../services/authentication-local-storage.service.js'
import User from '../../../../../../app/models/user.js'
import { HttpContext } from '@adonisjs/http-server'

interface LoginSuccessResponse {
  acceso: 'acceso concedido'
  token: string
}

interface LoginErrorResponse {
  acceso: 'acceso denegado'
  mensaje: string
}


interface CurrentUserResponse {
  id: number
  email: string
  fullName: string | null
  createdAt: string
  updatedAt: string | null
}

type LoginResponse = LoginSuccessResponse | LoginErrorResponse

/**
 * Repositorio que implementa la comunicación con la base de datos para procesos de autenticación
 * @class LoginAPIRepository
 */
export class LoginAPIRepository implements AuthenticationPorts {
  /**
   * Realiza el proceso de autenticación del usuario contra la base de datos
   * @param {AuthenticationEntity} authentication - Objeto Authentication con las credenciales de inicio de sesión
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos del usuario y token de sesión
   * @throws { RequiredAllFieldsException } si no se proporcionan las credenciales
   * @throws { RequiredFieldException } si algún campo de las credenciales está vacío
   * @throws { InvalidFieldFormatException } si algún campo de las credenciales tiene formato inválido
   * @throws { Error } si hay problemas de conexión con la base de datos
   */
  async login(authentication: AuthenticationEntity): Promise<AuthenticationEntity> {
    try {
      if (!authentication.props.loginCredentials) {
        throw new RequiredAllFieldsException()
      }

      this.validateCredentials(
        authentication.props.loginCredentials.email,
        authentication.props.loginCredentials.password
      )

      const user = await User.verifyCredentials(
        authentication.props.loginCredentials.email,
        authentication.props.loginCredentials.password
      )

      // Creamos el token con expiración de 1 hora
      const token = await User.accessTokens.create(user, ['*'], { expiresIn: '1h' })
      const tokenJson = token.toJSON ? token.toJSON() : token

      return new AuthenticationEntity({
        authState: {
          user: {
            id: user.id,
            password:'[REDACTED]',
            email: user.email,
            role_id: user.roleId,
          },
          // @ts-ignore
          token: tokenJson.token,
          isAuthenticated: true
        },
        loginCredentials: authentication.props.loginCredentials
      })
    } catch {
      throw new Error('Credenciales inválidas')
    }
  }

  /**
   * Cierra la sesión del usuario actual
   * @param {HttpContext} httpContext - Contexto HTTP que contiene el objeto auth
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   * @throws { Error } si hay problemas al cerrar la sesión
   */
  async logout(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      if (!user) {
        throw new Error('No hay usuario autenticado')
      }

      const token = user.currentAccessToken
      if (!token) {
        throw new Error('No hay token de sesión activo')
      }
      
      await User.accessTokens.delete(user, token.identifier)
    } catch {
      throw new Error('Error al cerrar sesión')
    }
  }

  /**
   * Obtiene la información del usuario actual
   * @param {HttpContext} httpContext - Contexto HTTP que contiene el objeto auth
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos del usuario
   * @throws { Error } si hay problemas al obtener la información del usuario
   */
  async getCurrentUser(httpContext: HttpContext): Promise<AuthenticationEntity> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      if (!user) {
        throw new Error('No hay usuario autenticado')
      }

      const token = user.currentAccessToken
      if (!token) {
        throw new Error('No hay token de sesión activo')
      }
      
      return new AuthenticationEntity({
        authState: {
          user: {
            id: user.id,
            password:'[REDACTED]',
            email: user.email,
            role_id: user.roleId,
          },
          // @ts-ignore
          token: token.token,
          isAuthenticated: true
        }
      })
    } catch {
      throw new Error('No se pudo obtener la información del usuario')
    }
  }

  /**
   * Obtiene el estado de autenticación del usuario
   * @param {HttpContext} httpContext - Contexto HTTP que contiene el objeto auth
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a la entidad de autenticación con los datos de sesión
   */
  // @ts-ignore
  async getAuthState(httpContext: HttpContext): Promise<AuthenticationEntity> {
    try {
      const currentUser = await this.getCurrentUser(httpContext)
      return currentUser
    } catch {
      return new AuthenticationEntity({
        authState: {
          token: '',
          isAuthenticated: false
        }
      })
    }
  }

  /**
   * ==========================================================================================================================
   * Funciones privadas
   * ==========================================================================================================================
   */

  /**
   * Obtiene el nombre del usuario de la sesión actual
   * @returns {Promise<string>} Promesa que resuelve a un string con el nombre del usuario
   * @private
   */
  // private async getSessionUserName(): Promise<string> {
  //   // const responseUser = await HttpService.get('/auth/session')
  //   // let userName: string = ''

  //   // if (responseUser.status === 200 && responseUser.data.person.personFirstname) {
  //   //   userName = responseUser.data.person.personFirstname
  //   // }

  //   // return userName
  //   return ''
  // }

  /**
   * Valida las credenciales de inicio de sesión del usuario
   * @param {string} email - Correo electrónico del usuario a validar
   * @param {string} password - Contraseña del usuario a validar
   * @throws {RequiredFieldException} si algún campo está vacío
   * @throws {InvalidFieldFormatException} si algún campo tiene formato inválido
   * @private
   */
  private validateCredentials(email: string, password: string): void {
    this.validateEmail(email)
    this.validatePassword(password)
  }

  /**
   * Valida el formato del correo electrónico y verifica posibles patrones de inyección SQL
   * @param {string} email - Correo electrónico a validar
   * @throws {RequiredFieldException} si el correo está vacío
   * @throws {InvalidFieldFormatException} si el correo tiene formato inválido o contiene patrones de inyección SQL
   * @private
   */
  private validateEmail(email: string): void {
    if (!email) {
      throw new RequiredFieldException('correo electrónico')
    }

    const emailFormatPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailFormatPattern.test(email)) {
      throw new InvalidFieldFormatException('correo electrónico')
    }

    const emailSqlInjectionPattern = /['"]/

    if (emailSqlInjectionPattern.test(email)) {
      throw new InvalidFieldFormatException('correo electrónico')
    }
  }

  /**
   * Valida una contraseña contra varios patrones de inyección SQL
   * @param {string} password - Contraseña a validar
   * @throws {RequiredFieldException} si la contraseña está vacía
   * @throws {InvalidFieldFormatException} si la contraseña contiene patrones de inyección SQL
   * @private
   */
  private validatePassword(password: string): void {
    if (!password) {
      throw new RequiredFieldException('contraseña')
    }

    const sqlInjectionPatterns = [
      /\bOR\b\s+['"]?\s*\d+\s*=\s*\d+\s*['"]?/i, // OR 1=1
      /\bAND\b\s+['"]?\s*\d+\s*=\s*\d+\s*['"]?/i, // AND 1=1
      /\bUNION\b\s+\bSELECT\b/i, // UNION SELECT
      /--/, // Comentarios SQL
      /\/\*/, // Comentarios multilínea
      /\s*DROP\s+TABLE/i, // DROP TABLE
      /\s*DELETE\s+FROM/i, // DELETE FROM
      /\s*INSERT\s+INTO/i, // INSERT INTO
      /\s*UPDATE\s+/i, // UPDATE
      /EXEC\s+(\w+)sp_/i, // Stored procedures
      /xp_cmdshell/i, // xp_cmdshell
      /'\s*OR\s*'1'='1/i, // ' OR '1'='1
      /'\s*OR\s*1=1\s*--/i, // ' OR 1=1 --
      /'\s*OR\s*1=1#/i, // ' OR 1=1#
      /'\s*OR\s*1=1\/\*/i, // ' OR 1=1/*
      /'\s*OR\s*''\s*=\s*'/i, // ' OR '' = '
      /'\s*OR\s*''\s*=\s*''\s*--/i, // ' OR '' = '' --
      /'\s*OR\s*""=""/i, // ' OR ""=""
      /'\s*OR\s*TRUE--/i, // ' OR TRUE--
      /'\s*OR\s*'1'='1'\s*--/i, // ' OR '1'='1' --
      /'\s*OR\s*'1'='1'\s*#/i, // ' OR '1'='1' #
      /'\s*OR\s*'1'='1'\/\*/i, // ' OR '1'='1'/*
      /admin'\s*--/i, // admin' --
      /'\s*OR\s*EXISTS\s*\(\s*SELECT/i, // ' OR EXISTS(SELECT * FROM users) --
      /'\s*OR\s*\(\s*SELECT\s*COUNT/i, // ' OR (SELECT COUNT(*) FROM users) > 0 --
      /'\s*OR\s*\(\s*SELECT\s*\w+\s*FROM/i, // ' OR (SELECT username FROM users LIMIT 1) = 'admin
      /'\s*AND\s*1=1\s*--/i, // ' AND 1=1 --
      /'\s*AND\s*1=2\s*--/i, // ' AND 1=2 --
      /'\s*AND\s*substring\s*\(\s*@@version/i, // ' AND substring(@@version,1,1) = '5
      /'\s*AND\s*ascii\s*\(\s*substring/i, // ' AND ascii(substring((SELECT password FROM users LIMIT 1),1,1)) > 64 --
      /'\s*OR\s*IF\s*\(\s*.*SLEEP/i, // ' OR IF(1=1, SLEEP(5), 0) --
      /'\s*OR\s*.*SLEEP\s*\(/i, // ' OR 1=1 AND SLEEP(3) --
      /'\s*OR\s*'a'='a/i, // ' OR 'a'='a
      /password'\s*OR\s*'1'='1/i, // password' OR '1'='1
      /'\s*OR\s*1=1\s*LIMIT\s*1/i, // ' OR 1=1 LIMIT 1 --
      /'\s*OR\s*''\s*=\s*''\s*OR\s*''\s*=\s*'/i, // ' OR '' = '' OR '' = '
      /'\s*OR\s*'1'\s*=\s*'1'\s*\/\*'/i // ' OR '1' = '1' /*'
    ]

    for (const pattern of sqlInjectionPatterns) {
      if (pattern.test(password)) {
        throw new InvalidFieldFormatException('contraseña')
      }
    }
  }
}
