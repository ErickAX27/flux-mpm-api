/**
 * Interfaz que define el tipo de usuario
 * @interface IUser
 */
export interface IUser {
  /**
   * ID del usuario
   * @type {number | null}
   */
  id: number | null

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
   * Token del usuario
   * @type {string | null}
   */
  token: string | null

  /**
   * Código PIN del usuario
   * @type {string | null}
   */
  pinCode: string | null

  /**
   * ID del rol del usuario
   * @type {number}
   */
  roleId: number

  /**
   * Fecha de expiración del código PIN
   * @type {Date | null}
   */
  pinCodeExpiresAt: Date | null

  /**
   * Acceso a la empresa
   * @type {string | null}
   */
  businessAccess: string | null

  /**
   * Fecha de creación del usuario
   * @type {Date | null}
   */
  createdAt: Date | null

  /**
   * Fecha de actualización del usuario
   * @type {Date | null}
   */
  updatedAt: Date | null

  /**
   * Fecha de eliminación del usuario
   * @type {Date | null}
   */
  deletedAt: Date | null

  /**
   * Indica si el usuario está activo
   * @type {boolean}
   */
  active: boolean

  /**
   * ID de la persona del usuario
   * @type {number}
   */
  personId: number
}
