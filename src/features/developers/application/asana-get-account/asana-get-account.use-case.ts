import type { AsanaTokenRepositoryInterface } from '../../../asana/domain/interfaces/asana-token-repository.interface.js'
import type { AsanaAccountServiceInterface } from '../../../asana/domain/interfaces/asana-account-service.interface.js'
import type { ReadDeveloperPort, UpdateDeveloperPort } from '../../domain/ports/developer.ports.js'

/**
 * Caso de uso para obtener el GID de una cuenta de Asana por email
 * Maneja la lógica de negocio para obtener y actualizar el GID de Asana de un desarrollador
 */
export class AsanaGetAccountUseCase {
  /**
   * Constructor del caso de uso
   * @param {AsanaTokenRepositoryInterface} asanaTokenRepository - Repositorio de tokens de Asana
   * @param {AsanaAccountServiceInterface} asanaAccountService - Servicio de cuentas de Asana
   * @param {ReadDeveloperPort & UpdateDeveloperPort} developerRepository - Repositorio de desarrolladores
   */
  constructor(
    private readonly asanaTokenRepository: AsanaTokenRepositoryInterface,
    private readonly asanaAccountService: AsanaAccountServiceInterface,
    private readonly developerRepository: ReadDeveloperPort & UpdateDeveloperPort
  ) {}

  /**
   * Verifica si un token de Asana está expirado.
   * @param expiresAt Fecha de expiración del token
   * @returns true si el token está expirado, false en caso contrario
   * @private
   */
  private isTokenExpired(expiresAt: string): boolean {
    const expirationDate = new Date(expiresAt)
    const currentDate = new Date()
    return currentDate >= expirationDate
  }

  /**
   * Obtiene el GID de Asana de un desarrollador por su email y lo actualiza en la base de datos
   * @param {number} developerId - ID del desarrollador
   * @param {number} userId - ID del usuario autenticado (para obtener el token de Asana)
   * @returns {Promise<string>} GID de Asana del desarrollador
   * @throws {Error} Si el token de Asana está expirado o no existe
   * @throws {Error} Si el desarrollador no existe
   * @throws {Error} Si no se encuentra el usuario en Asana
   */
  async execute(developerId: number, userId: number): Promise<string> {
    // Obtener el token de Asana del usuario
    const asanaToken = await this.asanaTokenRepository.findByUserId(userId)
    if (!asanaToken) {
      throw new Error('No se encontró un token de Asana para este usuario')
    }

    // Verificar si el token está expirado
    if (this.isTokenExpired(asanaToken.expiresAt)) {
      throw new Error('El token de Asana ha expirado. Por favor, refresque su sesión de Asana')
    }

    // Obtener el desarrollador
    const developer = await this.developerRepository.findById(developerId)
    if (!developer) {
      throw new Error('Desarrollador no encontrado')
    }

    // Obtener el GID de Asana por email
    const asanaGid = await this.asanaAccountService.getUserGidByEmail(
      asanaToken.accessToken,
      developer.asanaId
    )

    // Actualizar el desarrollador con el GID de Asana
    await this.developerRepository.update(developerId, {
      asanaAccountGid: asanaGid
    })

    return asanaGid
  }

  /**
   * Verifica si un email existe en Asana
   * @param {string} email - Email a verificar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<boolean>} true si el email existe en Asana, false en caso contrario
   */
  async verifyEmailExists(email: string, userId: number): Promise<boolean> {
    // Obtener el token de Asana del usuario
    const asanaToken = await this.asanaTokenRepository.findByUserId(userId)
    if (!asanaToken) {
      throw new Error('No se encontró un token de Asana para este usuario')
    }

    // Verificar si el token está expirado
    if (this.isTokenExpired(asanaToken.expiresAt)) {
      throw new Error('El token de Asana ha expirado. Por favor, refresque su sesión de Asana')
    }

    return await this.asanaAccountService.userExistsByEmail(asanaToken.accessToken, email)
  }
}
