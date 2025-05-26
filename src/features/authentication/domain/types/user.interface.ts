/**
 * Interfaz que define el tipo de usuario para autenticación
 * @interface IAuthUser
 */
export interface IAuthUser {
  /**
   * ID del usuario
   * @type {number}
   */
  id: number

  /**
   * Token de autenticación
   * @type {string}
   */
  token: string
}
