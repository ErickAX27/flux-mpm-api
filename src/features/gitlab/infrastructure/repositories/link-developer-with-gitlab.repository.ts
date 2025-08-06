/**
 * Repositorio para la vinculación de developer con GitLab.
 * (En este caso, delega en el repositorio de tokens para obtener el accessToken)
 */
import { GitlabTokenRepository } from './gitlab-token.repository.js'

/**
 * Repositorio para vincular un developer local con su cuenta de GitLab.
 */
export class LinkDeveloperWithGitlabRepository {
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
