import type { AsanaTokenServiceInterface } from '../../../asana/domain/interfaces/asana-token-service.interface.js'
import type { AsanaAccountServiceInterface } from '../../../asana/domain/interfaces/asana-account-service.interface.js'
import type { ReadDeveloperPort } from '../../domain/ports/developer.ports.js'

/**
 * Caso de uso para obtener usuarios del workspace de Asana
 * Maneja la lógica de negocio para obtener todos los usuarios disponibles de un workspace
 */
export class AsanaGetWorkspaceUsersUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface
  private readonly asanaAccountService: AsanaAccountServiceInterface
  private readonly developerRepository: ReadDeveloperPort

  /**
   * Constructor del caso de uso
   * @param {AsanaTokenServiceInterface} asanaTokenService - Servicio de tokens de Asana
   * @param {AsanaAccountServiceInterface} asanaAccountService - Servicio de cuentas de Asana
   * @param {ReadDeveloperPort} developerRepository - Repositorio de desarrolladores
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    asanaAccountService: AsanaAccountServiceInterface,
    developerRepository: ReadDeveloperPort
  ) {
    this.asanaTokenService = asanaTokenService
    this.asanaAccountService = asanaAccountService
    this.developerRepository = developerRepository
  }

  /**
   * Obtiene todos los usuarios del workspace de Asana, excluyendo los ya registrados
   * @param {number} userId - ID del usuario autenticado (para obtener el token de Asana)
   * @param {string} workspaceGid - GID del workspace de Asana
   * @returns {Promise<Array<{gid: string, name: string, email: string}>>} Lista de usuarios disponibles
   * @throws {Error} Si el token de Asana está expirado o no existe
   */
  async execute(
    userId: number,
    workspaceGid: string
  ): Promise<Array<{ gid: string; name: string; email: string }>> {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Obtener todos los desarrolladores para extraer los GIDs ya registrados
    const developers = await this.developerRepository.findAll()
    const excludedGids = developers
      .map((dev) => dev.asanaAccountGid)
      .filter((gid): gid is string => gid !== null && gid !== undefined)

    // Obtener usuarios del workspace excluyendo los ya registrados
    return await this.asanaAccountService.getWorkspaceUsers(accessToken, workspaceGid, excludedGids)
  }
}
