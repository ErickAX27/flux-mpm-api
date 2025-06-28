import type { AsanaTokenServiceInterface } from '../../domain/interfaces/asana-token-service.interface.js'
import type { AsanaWorkspaceServiceInterface } from '../../domain/interfaces/asana-workspace-service.interface.js'

/**
 * Caso de uso para obtener workspaces de Asana
 * Maneja la lógica de negocio para obtener todos los workspaces disponibles de un usuario
 */
export class GetWorkspacesUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface
  private readonly asanaWorkspaceService: AsanaWorkspaceServiceInterface

  /**
   * Constructor del caso de uso
   * @param {AsanaTokenServiceInterface} asanaTokenService - Servicio para manejar tokens de Asana
   * @param {AsanaWorkspaceServiceInterface} asanaWorkspaceService - Servicio para manejar workspaces de Asana
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    asanaWorkspaceService: AsanaWorkspaceServiceInterface
  ) {
    this.asanaTokenService = asanaTokenService
    this.asanaWorkspaceService = asanaWorkspaceService
  }

  /**
   * Obtiene todos los workspaces disponibles de Asana para un usuario
   * @param {number} userId - ID del usuario autenticado (para obtener el token de Asana)
   * @returns {Promise<Array<{gid: string, name: string, resourceType: string}>>} Lista de workspaces disponibles
   * @throws {Error} Si el token de Asana está expirado o no existe
   */
  async execute(
    userId: number
  ): Promise<Array<{ gid: string; name: string; resourceType: string }>> {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Obtener workspaces de Asana
    return await this.asanaWorkspaceService.getWorkspaces(accessToken)
  }
}
