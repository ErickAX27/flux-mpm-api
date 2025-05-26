/**
 * Interfaz que define la estructura de un usuario
 * @interface IUser
 */
export interface IUser {
  id: string
  email: string
  password: string
  roleId: string
  token?: string
}
