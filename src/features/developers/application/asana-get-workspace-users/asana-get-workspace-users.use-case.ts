import type { AsanaTokenRepositoryInterface } from '../../../asana/domain/interfaces/asana-token-repository.interface.js'
import type { AsanaAccountServiceInterface } from '../../../asana/domain/interfaces/asana-account-service.interface.js'
import type { ReadDeveloperPort } from '../../domain/ports/developer.ports.js'

/**
 * Caso de uso para obtener usuarios del workspace de Asana
 * Maneja la lógica de negocio para obtener usuarios disponibles excluyendo los ya registrados
 */
export class AsanaGetWorkspaceUsersUseCase {
  /**
   * Constructor del caso de uso
   * @param {AsanaTokenRepositoryInterface} asanaTokenRepository - Repositorio de tokens de Asana
   * @param {AsanaAccountServiceInterface} asanaAccountService - Servicio de cuentas de Asana
   * @param {ReadDeveloperPort} developerRepository - Repositorio de desarrolladores
   */
  constructor(
    private readonly asanaTokenRepository: AsanaTokenRepositoryInterface,
    private readonly asanaAccountService: AsanaAccountServiceInterface,
    private readonly developerRepository: ReadDeveloperPort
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
   * Obtiene todos los usuarios del workspace de Asana, excluyendo los ya registrados
   * @param {number} userId - ID del usuario autenticado (para obtener el token de Asana)
   * @returns {Promise<Array<{gid: string, name: string, email: string}>>} Lista de usuarios disponibles
   * @throws {Error} Si el token de Asana está expirado o no existe
   */
  async execute(userId: number): Promise<Array<{ gid: string; name: string; email: string }>> {
    // Obtener el token de Asana del usuario
    const asanaToken = await this.asanaTokenRepository.findByUserId(userId)
    if (!asanaToken) {
      throw new Error('No se encontró un token de Asana para este usuario')
    }

    // Verificar si el token está expirado
    if (this.isTokenExpired(asanaToken.expiresAt)) {
      throw new Error('El token de Asana ha expirado. Por favor, refresque su sesión de Asana')
    }

    // Obtener todos los desarrolladores para extraer los GIDs ya registrados
    const developers = await this.developerRepository.findAll()
    const excludedGids = developers
      .map((dev) => dev.asanaAccountGid)
      .filter((gid): gid is string => gid !== null && gid !== undefined)

    // Obtener usuarios del workspace excluyendo los ya registrados
    return await this.asanaAccountService.getWorkspaceUsers(asanaToken.accessToken, excludedGids)
  }
}
