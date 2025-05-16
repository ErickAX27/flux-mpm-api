// import * as SecureStore from 'expo-secure-store'
// import { AUTHENTICATION_KEY } from '@env'
// import { AuthenticationEntity } from '../../domain/entities/authentication.entity'

// /**
//  * Clase para gestionar el almacenamiento seguro de información del usuario
//  * @class UserStorage
//  */
// export class AuthenticationLocalStorageService {
//   /**
//    * Guarda las credenciales de inicio de sesión
//    * @param {AuthenticationEntity} authenticationEntity - Objeto AuthenticationEntity
//    * @throws {Error} Si hay un error al guardar la información de autenticación
//    * @returns {Promise<void>}
//    */
//   async localStoreAuthentication(authenticationEntity: AuthenticationEntity): Promise<void> {
//     if (!authenticationEntity) {
//       throw new Error(
//         'AuthenticationEntity es necesario para guardar la información de autenticación'
//       )
//     }

//     if (!authenticationEntity.props.authState?.isAuthenticated) {
//       throw new Error('AuthenticationEntity no tiene un estado de autenticación válido')
//     }

//     try {
//       await this.safeSecureOperation(async () => {
//         await SecureStore.setItemAsync(AUTHENTICATION_KEY, JSON.stringify(authenticationEntity))
//       }, undefined)
//     } catch (error) {
//       throw new Error('Error al guardar la información de autenticación: ' + error)
//     }
//   }

//   /**
//    * ==========================================================================================================================
//    * Funciones privadas
//    * ==========================================================================================================================
//    */

//   /**
//    * Ejecuta una operación de SecureStore de manera segura
//    * @template T - Tipo de dato que devuelve la operación
//    * @param {() => Promise<T>} operation - Función que realiza la operación de SecureStore
//    * @param {T} defaultValue - Valor por defecto en caso de error
//    * @returns {Promise<T>} Resultado de la operación o valor por defecto en caso de error
//    * @private
//    */
//   private async safeSecureOperation<T>(operation: () => Promise<T>, defaultValue: T): Promise<T> {
//     try {
//       return await operation()
//     } catch (error) {
//       console.error('Error en operación SecureStore:', error)
//       return defaultValue
//     }
//   }

//   /**
//    * Obtiene un elemento del almacenamiento seguro de manera segura
//    * @param {string} key - Clave del elemento a obtener
//    * @returns {Promise<string | null>} Valor almacenado o null si no existe o hay error
//    * @private
//    */
//   private async getItemSafely(key: string): Promise<string | null> {
//     return await this.safeSecureOperation(() => SecureStore.getItemAsync(key), null)
//   }

//   // /**
//   //  * Guarda el token de autenticación
//   //  * @param {string} token - Token de autenticación a guardar
//   //  * @returns {Promise<void>}
//   //  */
//   // async saveToken(token: string): Promise<void> {
//   //   if (!token) return;
//   //   await this.safeSecureOperation(
//   //     () => SecureStore.setItemAsync(this.TOKEN_KEY, token),
//   //     undefined
//   //   );
//   // }

//   // /**
//   //  * Obtiene el token de autenticación almacenado
//   //  * @returns {Promise<string | null>} Token de autenticación o null si no existe
//   //  */
//   // async getToken(): Promise<string | null> {
//   //   return await this.safeSecureOperation(
//   //     () => SecureStore.getItemAsync(this.TOKEN_KEY),
//   //     null
//   //   );
//   // }

//   // /**
//   //  * Guarda la información del usuario
//   //  * @param {User} user - Información del usuario a guardar
//   //  * @returns {Promise<void>}
//   //  */
//   // async saveUser(user: User): Promise<void> {
//   //   if (!user) return;
//   //   await this.safeSecureOperation(
//   //     () => SecureStore.setItemAsync(this.USER_KEY, JSON.stringify(user)),
//   //     undefined
//   //   );
//   // }

//   // /**
//   //  * Obtiene la información del usuario almacenado
//   //  * @returns {Promise<User | null>} Información del usuario o null si no existe
//   //  */
//   // async getUser(): Promise<User | null> {
//   //   try {
//   //     const userJson = await this.getItemSafely(this.USER_KEY);
//   //     if (userJson) {
//   //       return JSON.parse(userJson);
//   //     }
//   //   } catch (error) {
//   //     console.error('Error al obtener usuario:', error);
//   //   }
//   //   return null;
//   // }

//   // /**
//   //  * Obtiene las credenciales de inicio de sesión almacenadas
//   //  * @returns {Promise<ILoginCredentials | null>} Credenciales almacenadas o null si no existen
//   //  */
//   // async getCredentials(): Promise<ILoginCredentials | null> {
//   //   try {
//   //     const credentialsJson = await this.getItemSafely(this.CREDENTIALS_KEY);
//   //     if (credentialsJson) {
//   //       return JSON.parse(credentialsJson);
//   //     }
//   //   } catch (error) {
//   //     console.error('Error al obtener credenciales:', error);
//   //     // Si hay un error, intentamos eliminar las credenciales posiblemente corruptas
//   //     await this.safeSecureOperation(
//   //       () => SecureStore.deleteItemAsync(this.CREDENTIALS_KEY),
//   //       undefined
//   //     );
//   //   }
//   //   return null;
//   // }

//   // /**
//   //  * Verifica si existen credenciales almacenadas
//   //  * @returns {Promise<boolean>} true si existen credenciales válidas, false en caso contrario
//   //  */
//   // async hasCredentials(): Promise<boolean> {
//   //   try {
//   //     const credentials = await this.getCredentials();
//   //     return !!(credentials && credentials.email && credentials.password);
//   //   } catch (error) {
//   //     console.error('Error al verificar credenciales:', error);
//   //     return false;
//   //   }
//   // }

//   // /**
//   //  * Elimina la información de autenticación pero mantiene las credenciales
//   //  * @returns {Promise<void>}
//   //  */
//   // async clearAuth(): Promise<void> {
//   //   // Solo elimina el token, mantiene las credenciales
//   //   await this.safeSecureOperation(
//   //     () => SecureStore.deleteItemAsync(this.TOKEN_KEY),
//   //     undefined
//   //   );
//   //   await this.safeSecureOperation(
//   //     () => SecureStore.deleteItemAsync(this.USER_KEY),
//   //     undefined
//   //   );
//   // }

//   // /**
//   //  * Elimina toda la información de autenticación incluyendo credenciales
//   //  * @returns {Promise<void>}
//   //  */
//   // async clearAll(): Promise<void> {
//   //   // Elimina todo, incluyendo credenciales
//   //   await this.safeSecureOperation(
//   //     () => SecureStore.deleteItemAsync(this.TOKEN_KEY),
//   //     undefined
//   //   );
//   //   await this.safeSecureOperation(
//   //     () => SecureStore.deleteItemAsync(this.USER_KEY),
//   //     undefined
//   //   );
//   //   await this.safeSecureOperation(
//   //     () => SecureStore.deleteItemAsync(this.CREDENTIALS_KEY),
//   //     undefined
//   //   );
//   // }
// }
