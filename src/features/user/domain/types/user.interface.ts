/**
 * Interfaz que define el tipo de usuario según la migración y el modelo
 * @interface Iuser
 */
export interface Iuser {
  /**
   * ID del usuario
   * @type {number}
   */
  id: number

  /**
   * Correo electrónico del usuario
   * @type {string}
   */
  email: string

  /**
   * Contraseña del usuario
   * @type {string}
   */
  password: string

  /**
   * ID del rol del usuario
   * @type {number | null}
   */
  roleId: number | null

  /**
   * Token del usuario
   * @type {string | undefined}
   */
  token?: string
}
