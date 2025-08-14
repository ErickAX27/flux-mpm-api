/**
 * Interfaz que define el tipo de usuario según la migración y el modelo
 * @interface IUser
 */
export interface IUser {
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
   * @type {number}
   */
  roleId: number

  /**
   * Token del usuario
   * @type {string | undefined}
   */
  token?: string

  /**
   * ID del rol del usuario
   * @type {number}
   */
  personId: number

  /**
   * Gid de usuario en Asana
   * @type {number}
   */
  userGid?: string

  /**
   * ID de usuario en GitLab
   * @type {number}
   */
  gitlabUserId?: number

  /**
   * Foto del usuario
   * @type {string}
   */
  photo?: string
}
