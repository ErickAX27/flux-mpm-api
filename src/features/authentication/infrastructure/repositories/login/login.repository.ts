import { AuthenticationEntity } from '../../../domain/entities/authentication.entity.js'
import { AuthenticationPorts } from '../../../domain/ports/authentication.ports.js'
import { RequiredFieldException } from '../../../../../shared/domain/exceptions/required-field.exception.js'
import { InvalidFieldFormatException } from '../../../../../shared/domain/exceptions/invalid-field-format.exception.js'
import { RequiredAllFieldsException } from '../../../../../shared/domain/exceptions/required-all-fields.exception.js'
import User from '../../../../../../app/models/user.js'
import { IToken } from '../login-api/types/token.interface.js'

/**
 * Repositorio que implementa la comunicación con la base de datos para el proceso de login
 * @class LoginRepository
 */
export class LoginRepository implements Pick<AuthenticationPorts, 'login'> {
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
      const token = await User.accessTokens.create(user, ['*'], { expiresIn: '24h' })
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
      /\bOR\b\s+['"]?\s*\d+\s*=\s*\d+\s*['"]?/i,
      /\bAND\b\s+['"]?\s*\d+\s*=\s*\d+\s*['"]?/i,
      /\bUNION\b\s+\bSELECT\b/i,
      /--/,
      /\/\*/,
      /\s*DROP\s+TABLE/i,
      /\s*DELETE\s+FROM/i,
      /\s*INSERT\s+INTO/i,
      /\s*UPDATE\s+/i,
      /EXEC\s+(\w+)sp_/i,
      /xp_cmdshell/i,
      /'\s*OR\s*'1'='1/i,
      /'\s*OR\s*1=1\s*--/i,
      /'\s*OR\s*1=1#/i,
      /'\s*OR\s*1=1\/\*/i,
      /'\s*OR\s*''\s*=\s*'/i,
      /'\s*OR\s*''\s*=\s*''\s*--/i,
      /'\s*OR\s*""=""/i,
      /'\s*OR\s*TRUE--/i,
      /'\s*OR\s*'1'='1'\s*--/i,
      /'\s*OR\s*'1'='1'\s*#/i,
      /'\s*OR\s*'1'='1'\/\*/i,
      /admin'\s*--/i,
      /'\s*OR\s*EXISTS\s*\(\s*SELECT/i,
      /'\s*OR\s*\(\s*SELECT\s*COUNT/i,
      /'\s*OR\s*\(\s*SELECT\s*\w+\s*FROM/i,
      /'\s*AND\s*1=1\s*--/i,
      /'\s*AND\s*1=2\s*--/i,
      /'\s*AND\s*substring\s*\(\s*@@version/i,
      /'\s*AND\s*ascii\s*\(\s*substring/i,
      /'\s*OR\s*IF\s*\(\s*.*SLEEP/i,
      /'\s*OR\s*.*SLEEP\s*\(/i,
      /'\s*OR\s*'a'='a/i,
      /password'\s*OR\s*'1'='1/i,
      /'\s*OR\s*1=1\s*LIMIT\s*1/i,
      /'\s*OR\s*''\s*=\s*''\s*OR\s*''\s*=\s*'/i,
      /'\s*OR\s*'1'\s*=\s*'1'\s*\/\*'/i
    ]

    for (const pattern of sqlInjectionPatterns) {
      if (pattern.test(password)) {
        throw new InvalidFieldFormatException('contraseña')
      }
    }
  }
}
