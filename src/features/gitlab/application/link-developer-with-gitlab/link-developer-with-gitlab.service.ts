/**
 * Servicio de aplicación para vincular un developer local con su cuenta de GitLab usando el gitlabId (username).
 * @module LinkDeveloperWithGitlabService
 */
import type { GitlabTokenRepositoryInterface } from '../../domain/interfaces/gitlab-token-repository.interface.js'
import { GitlabTokenManagerService } from '../../domain/services/gitlab-token-manager.service.js'
import axios from 'axios'

/**
 * Servicio de aplicación para vincular developers con GitLab
 */
export class LinkDeveloperWithGitlabService {
  private tokenManager: GitlabTokenManagerService

  /**
   * Crea una instancia del servicio para vincular developers con GitLab.
   * @param tokenRepository Repositorio para obtener tokens de GitLab
   */
  constructor(tokenRepository: GitlabTokenRepositoryInterface) {
    this.tokenManager = new GitlabTokenManagerService(tokenRepository)
  }

  /**
   * Vincula un Developer local con su cuenta de GitLab usando el gitlabId (username).
   * @param userId ID del usuario autenticado
   * @param developerId ID del developer local
   * @returns Objeto con el developer actualizado o null si no se encuentra el usuario de GitLab
   */
  async execute(userId: number, developerId: number): Promise<Record<string, unknown> | null> {
    const token = await this.tokenManager.getValidToken(userId)

    // Obtener el developer local
    const developerModule = await import('#models/developer')
    const developer = await developerModule.default.query().where('id', developerId).first()

    if (!developer) {
      throw new Error('Developer no encontrado')
    }

    if (!developer.gitlabId) {
      throw new Error('El developer no tiene un gitlabId (username) válido')
    }

    try {
      // Buscar el usuario en GitLab por username (gitlabId)
      const response = await axios.get('https://gitlab.com/api/v4/users', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          username: developer.gitlabId
        }
      })

      const gitlabUsers = response.data
      const matchingUser = gitlabUsers.find(
        (user: Record<string, unknown>) => user.username === developer.gitlabId
      )

      if (!matchingUser) {
        return null // No se encontró el usuario en GitLab
      }

      // Actualizar el developer con información adicional de GitLab
      developer.gitlabUserId = matchingUser.id as number
      developer.gitlabAvatar = matchingUser.avatar_url as string
      await developer.save()

      return {
        id: developer.id,
        personId: developer.personId,
        gitlabId: developer.gitlabId,
        gitlabUserId: developer.gitlabUserId,
        gitlabUser: {
          id: matchingUser.id,
          name: matchingUser.name,
          username: matchingUser.username,
          email: matchingUser.email,
          avatarUrl: matchingUser.avatar_url
        }
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || error.message
        throw new Error(`Error al buscar usuario en GitLab: ${errorMessage}`)
      }
      throw new Error('Error inesperado al buscar usuario en GitLab')
    }
  }
}
