import { Iuser } from '../types/user.interface.js'

/**
 * Entidad de usuario
 * @class UserEntity
 */
export class UserEntity {
  /**
   * Constructor de la entidad de usuario
   * @param {Iuser} properties - Propiedades del usuario
   */
  constructor(private readonly properties: Iuser) {}

  /**
   * Obtiene las propiedades del usuario
   * @returns {Iuser} Propiedades del usuario
   */
  get props(): Iuser {
    return this.properties
  }
}
