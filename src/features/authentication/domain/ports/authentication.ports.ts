import { AuthenticationEntity } from '../entities/authentication.entity.js'
import { IAuthUser } from '../types/user.interface.js'

/**
 * Interfaz que define los puertos de autenticación para la comunicación con servicios externos
 * @interface AuthenticationPorts
 */
export interface AuthenticationPorts {
  /**
   * Realiza el proceso de autenticación del usuario.
   * <br />
   * - Inicia sesión y almacena las credenciales del usuario en el almacenamiento local si la autenticación es exitosa.
   * @param {AuthenticationEntity} authenticationEntity - Entidad con las credenciales de autenticación
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a la entidad de autenticación con los datos de sesión
   */
  login(authenticationEntity: AuthenticationEntity): Promise<AuthenticationEntity>

  /**
   * Cierra la sesión del usuario actual
   * @param {IAuthUser} user - Usuario que desea cerrar sesión
   * @returns {Promise<void>} Promesa que se resuelve cuando la sesión se ha cerrado
   */
  logout(user: IAuthUser): Promise<void>

  /**
   * Obtiene la información del usuario actual
   * @param {IAuthUser} user - Usuario del cual se desea obtener la información
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a la entidad de autenticación con los datos del usuario
   */
  getCurrentUser(user: IAuthUser): Promise<AuthenticationEntity>

  // /**
  //  * Guarda las credenciales del usuario en el almacenamiento local para futuras autenticaciones,
  //  * preferiblemente con la biometría del dispositivo cuando esté disponible.
  //  * @param {AuthenticationEntity} authenticationEntity - Entidad con las credenciales de autenticación
  //  * @returns {Promise<void>} Promesa que resuelve a la entidad de autenticación con los datos de sesión
  //  */
  // storeAuthState(authenticationEntity: AuthenticationEntity): Promise<void>

  /**
   * Obtiene el estado de autenticación del usuario
   * @param {AuthenticationEntity} authenticationEntity - Entidad con las credenciales de autenticación
   * @returns {Promise<AuthenticationEntity>} Promesa que resuelve a la entidad de autenticación con los datos de sesión
   */
  getAuthState(authenticationEntity: AuthenticationEntity): Promise<AuthenticationEntity>

  // saveAuthState(token: string, user: User): Promise<void>;
  // getAuthState(): Promise<{ token: string | null; user: User | null }>;
  // clearAuthState(): Promise<void>;
  // clearFullAuthState(): Promise<void>;
  // isBiometricAvailable(): Promise<boolean>;
  // authenticateWithBiometrics(): Promise<boolean>;
}
