import { AuthenticationEntity } from '../../../domain/entities/authentication.entity.js'
import { AuthenticationPorts } from '../../../domain/ports/authentication.ports.js'
import { RequiredFieldException } from '../../../../../shared/domain/exceptions/required-field.exception.js'
import { InvalidFieldFormatException } from '../../../../../shared/domain/exceptions/invalid-field-format.exception.js'
import { RequiredAllFieldsException } from '../../../../../shared/domain/exceptions/required-all-fields.exception.js'
import User from '../../../../../../app/models/user.js'
import { IToken } from './types/token.interface.js'
import { IUser } from '../../../../user/domain/types/user.interface.js'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

/**
 * Repositorio que implementa la comunicación con la base de datos para procesos de autenticación
 * @class LoginAPIRepository
 */
export class LoginAPIRepository implements Pick<AuthenticationPorts, 'login'> {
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
      const tokenJson = (token.toJSON ? token.toJSON() : token) as IToken

      return new AuthenticationEntity({
        authState: {
          user: {
            id: user.id,
            password: '[REDACTED]',
            email: user.email,
            roleId: user.roleId,
            personId: user.personId
          },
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
   * @param {IUser} user - Usuario del cual se desea cerrar la sesión
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   * @throws { Error } si hay problemas al cerrar la sesión
   */
  async logout(user: IUser): Promise<void> {
    try {
      const tokenableId = user.id

      if (!tokenableId) {
        throw new Error('Usuario no válido')
      }

      // Buscar el token más reciente no expirado
      const token = await db
        .from('auth_access_tokens')
        .where('tokenable_id', tokenableId)
        .andWhere('expires_at', '>', DateTime.now().toFormat('yyyy-MM-dd HH:mm:ss'))
        .orderBy('created_at', 'desc')
        .first()

      if (!token) {
        throw new Error('No hay token activo para este usuario')
      }

      // Eliminar el token encontrado
      await db.from('auth_access_tokens').where('tokenable_id', token.id).delete()

      return void 0
    } catch (error) {
      throw new Error(
        `Error al cerrar sesión: ${error instanceof Error ? error.message : 'Error desconocido'}`
      )
    }
  }

  /**
   * Obtiene la información del usuario actual
   * @param {IUser} user - Usuario del cual se desea obtener la información
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a un objeto Authentication con los datos del usuario
   * @throws { Error } si hay problemas al obtener la información del usuario
   */
  async getCurrentUser(user: IUser): Promise<AuthenticationEntity> {
    try {
      const foundUser = await User.find(user.id)
      if (!foundUser) {
        throw new Error('Usuario no encontrado')
      }

      const token = user.token
      if (!token) {
        throw new Error('No hay token de sesión activo')
      }

      return new AuthenticationEntity({
        authState: {
          user: {
            id: foundUser.id,
            password: '[REDACTED]',
            email: foundUser.email,
            roleId: foundUser.roleId,
            personId: foundUser.personId
          },
          token: token,
          isAuthenticated: true
        }
      })
    } catch (error) {
      throw new Error(
        `No se pudo obtener la información del usuario: ${error instanceof Error ? error.message : 'Error desconocido'}`
      )
    }
  }

  /**
   * Obtiene el estado de autenticación del usuario
   * @param {IUser} iuser - Usuario del cual se desea obtener el estado de autenticación
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a la entidad de autenticación con los datos de sesión
   */
  async getAuthState(iuser: IUser): Promise<AuthenticationEntity> {
    try {
      const currentUser = await this.getCurrentUser(iuser)
      return currentUser
    } catch (error) {
      console.error('Error al obtener el estado de autenticación:', error)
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
