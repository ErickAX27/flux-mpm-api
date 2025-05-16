import type { IAuth } from '../types/auth.interface.ts'

/**
 * Entidad de autenticación que representa el estado de autenticación de un usuario.
 * <br/>
 * Contiene los datos necesarios para el proceso de autenticación
 */
export class AuthEntity {
  /**
   * Crea una instancia de AuthEntity
   * @param {IAuth} properties - Objeto con las propiedades de autenticación
   */
  constructor(private readonly properties: IAuth) {}

  /**
   * Obtiene las propiedades de autenticación
   * @returns {IAuth} Las propiedades de autenticación
   * @example
   * const auth = new AuthEntity({ token: 'abc123', userId: '456' })
   * const authProps = auth.props
   * // authProps contiene { token: 'abc123', userId: '456' }
   */
  get props(): IAuth {
    // console.error('buihbui')
    return this.properties
  }
}
