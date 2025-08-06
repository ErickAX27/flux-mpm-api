/**
 * Repositorio para obtener información de grupos de GitLab.
 * (En este caso, delega en el repositorio de tokens para obtener el accessToken)
 */
import { GitlabTokenRepository } from './gitlab-token.repository.js'

/**
 *
 */
export class GetUserGroupsRepository {
  private tokenRepository = new GitlabTokenRepository()

  /**
   * Obtiene el accessToken de GitLab para un usuario.
   * @param userId ID del usuario
   * @returns El accessToken o null si no existe
   */
  async getAccessToken(userId: number): Promise<string | null> {
    const token = await this.tokenRepository.findByUserId(userId)
    return token?.accessToken || null
  }
}
