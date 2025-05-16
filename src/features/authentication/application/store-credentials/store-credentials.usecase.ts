// import { AuthenticationEntity } from '../../domain/entities/authentication.entity.js'
// import { AuthenticationPorts } from '../../domain/ports/authentication.ports.js'

// /**
//  * Caso de uso para almacenar las credenciales del usuario
//  * @class StoreCredentialsUsecase
//  */
// export class StoreCredentialsUsecase {
//   /**
//    * Constructor del caso de uso para almacenar las credenciales del usuario
//    * @param {AuthenticationPorts} authenticationPorts - Puerto definido para la autenticación
//    */
//   constructor(
//     private readonly authenticationPorts: Pick<AuthenticationPorts, 'storeAuthState'>
//   ) {}

//   /**
//    * Guarda las credenciales del usuario en el almacenamiento local para futuras autenticaciones,
//    * preferiblemente con la biometría del dispositivo cuando esté disponible.
//    * @param {AuthenticationEntity} authenticationEntity - Entidad con las credenciales de autenticación
//    * @returns {Promise<void>} Promesa que resuelve a la entidad de autenticación con los datos de sesión
//    */
//   async run(authenticationEntity: AuthenticationEntity): Promise<void> {
//     await this.authenticationPorts.storeAuthState(authenticationEntity)
//   }
// }
