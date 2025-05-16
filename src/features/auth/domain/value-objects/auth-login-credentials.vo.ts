/**
 * Objeto de valor que representa las credenciales de inicio de sesión
 * Encapsula los datos necesarios para autenticar a un usuario
 */
export class AuthLoginCredentialsVO {
  /**
   * Constructor de las credenciales de inicio de sesión
   * @param {string} email Correo electrónico del usuario
   * @param {string} password Contraseña del usuario
   */
  private constructor(
    readonly email: string,
    readonly password: string
  ) {}
}
