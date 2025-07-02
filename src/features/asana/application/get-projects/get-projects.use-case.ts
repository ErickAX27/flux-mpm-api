import type { AsanaTokenServiceInterface } from '../../domain/interfaces/asana-token-service.interface.js'
import type { AsanaProjectServiceInterface } from '../../domain/interfaces/asana-project-service.interface.js'

/**
 * Caso de uso para obtener proyectos de Asana
 * Maneja la lógica de negocio para obtener todos los proyectos de un workspace específico
 */
export class GetProjectsUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface
  private readonly asanaProjectService: AsanaProjectServiceInterface

  /**
   * Constructor del caso de uso
   * @param {AsanaTokenServiceInterface} asanaTokenService - Servicio para manejar tokens de Asana
   * @param {AsanaProjectServiceInterface} asanaProjectService - Servicio para manejar proyectos de Asana
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    asanaProjectService: AsanaProjectServiceInterface
  ) {
    this.asanaTokenService = asanaTokenService
    this.asanaProjectService = asanaProjectService
  }

  /**
   * Obtiene todos los proyectos de un workspace específico de Asana para un usuario
   * @param {number} userId - ID del usuario autenticado (para obtener el token de Asana)
   * @param {string} workspaceId - ID del workspace de Asana
   * @returns {Promise<Array<{gid: string, name: string, notes?: string, color?: string, archived: boolean}>>} Lista de proyectos del workspace
   * @throws {Error} Si el token de Asana está expirado o no existe
   */
  async execute(
    userId: number,
    workspaceId: string
  ): Promise<
    Array<{ gid: string; name: string; notes?: string; color?: string; archived: boolean }>
  > {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Obtener proyectos de Asana del workspace específico
    return await this.asanaProjectService.getProjects(accessToken, workspaceId)
  }
}
