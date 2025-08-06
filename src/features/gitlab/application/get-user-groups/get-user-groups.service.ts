/**
 * Servicio de aplicación para obtener los grupos del usuario autenticado en GitLab.
 */
import type { GitlabTokenRepositoryInterface } from '../../domain/interfaces/gitlab-token-repository.interface.js'
import { GitlabTokenManagerService } from '../../domain/services/gitlab-token-manager.service.js'
import axios from 'axios'

/**
 * Interfaz para grupos de GitLab
 */
interface GitlabGroup {
  id: number
  name: string
  path: string
  parent_id?: number | null
  subgroups?: GitlabGroup[]
}

/**
 * Servicio de aplicación para obtener los grupos de un usuario en GitLab.
 */
export class GetUserGroupsService {
  private tokenManager: GitlabTokenManagerService

  /**
   * Crea una instancia del servicio para obtener grupos de usuario en GitLab.
   * @param tokenRepository Repositorio para obtener tokens de GitLab
   */
  constructor(tokenRepository: GitlabTokenRepositoryInterface) {
    this.tokenManager = new GitlabTokenManagerService(tokenRepository)
  }

  /**
   * Obtiene los grupos a los que pertenece el usuario autenticado en GitLab.
   * @param userId ID del usuario local
   * @returns Lista de grupos de GitLab
   */
  async execute(userId: number): Promise<GitlabGroup[]> {
    const token = await this.tokenManager.getValidToken(userId)

    const response = await axios.get('https://gitlab.com/api/v4/groups', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
    const groups = response.data
    // Crear un mapa de grupos por id
    const groupMap: Record<string, GitlabGroup> = {}
    groups.forEach((group: GitlabGroup) => {
      group.subgroups = []
      groupMap[group.id] = group
    })
    // Agrupar subgrupos bajo su grupo padre
    const rootGroups: GitlabGroup[] = []
    groups.forEach((group: GitlabGroup) => {
      if (group.parent_id && groupMap[group.parent_id]) {
        groupMap[group.parent_id].subgroups!.push(group)
      } else {
        rootGroups.push(group)
      }
    })
    return rootGroups
  }
}
