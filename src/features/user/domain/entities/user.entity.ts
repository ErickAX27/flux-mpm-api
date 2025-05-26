import { IUser } from '../types/user.interface.js'

/**
 * Entidad que representa un usuario en el sistema
 * @class UserEntity
 */
export class UserEntity {
  /**
   * Constructor de la entidad de usuario
   * @param {IUser} properties - Propiedades del usuario
   */
  constructor(private readonly properties: IUser) {}

  /**
   * Obtiene las propiedades del usuario
   * @returns {IUser} Propiedades del usuario
   */
  get props(): IUser {
    return this.properties
  }
}
