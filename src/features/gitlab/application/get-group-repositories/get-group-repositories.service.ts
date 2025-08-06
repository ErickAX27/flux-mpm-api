/**
 * Servicio de aplicación para obtener los repositorios de un grupo específico en GitLab
 * que no estén registrados en el sistema local
 */
import type { GitlabTokenRepositoryInterface } from '../../domain/interfaces/gitlab-token-repository.interface.js'
import { GitlabTokenManagerService } from '../../domain/services/gitlab-token-manager.service.js'
import axios from 'axios'

/**
 * Interfaz para los proyectos de GitLab
 */
interface GitlabProject {
  id: number
  name: string
  path: string
  description: string
  visibility: string

  web_url: string
  ssh_url_to_repo: string
  http_url_to_repo: string
  created_at: string
  last_activity_at: string

  namespace?: unknown
  owner?: unknown
}

/**
 * Servicio de aplicación para obtener repositorios de un grupo de GitLab
 */
export class GetGroupRepositoriesService {
  private tokenManager: GitlabTokenManagerService

  /**
   * Crea una instancia del servicio para obtener repositorios de grupos de GitLab.
   * @param tokenRepository Repositorio para obtener tokens de GitLab
   */
  constructor(tokenRepository: GitlabTokenRepositoryInterface) {
    this.tokenManager = new GitlabTokenManagerService(tokenRepository)
  }

  /**
   * Obtiene los repositorios de un grupo específico en GitLab que no estén registrados localmente.
   * @param userId ID del usuario autenticado
   * @param gitlabGroupId ID del grupo en GitLab
   * @returns Lista de repositorios no registrados en el sistema
   */
  async execute(userId: number, gitlabGroupId: number): Promise<Record<string, unknown>[]> {
    const token = await this.tokenManager.getValidToken(userId)

    // Obtener todos los proyectos del grupo desde GitLab
    const response = await axios.get(`https://gitlab.com/api/v4/groups/${gitlabGroupId}/projects`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        // eslint-disable-next-line camelcase
        per_page: 100, // Máximo de proyectos por página
        // eslint-disable-next-line camelcase
        include_subgroups: false // Solo proyectos del grupo, no de subgrupos
      }
    })

    const gitlabProjects = response.data

    // Obtener los repositorios ya registrados en el sistema para este grupo
    const repositoryModule = await import('#models/repository')
    const registeredRepositories = await repositoryModule.default
      .query()
      .where('groupId', gitlabGroupId)
      .exec()

    // Crear un set de IDs de repositorios ya registrados
    const registeredGitlabIds = new Set(
      registeredRepositories.map((repo) => repo.gitlabId).filter((id) => id !== null)
    )

    // Filtrar solo los repositorios que no están registrados
    const unregisteredProjects = gitlabProjects.filter(
      (project: GitlabProject) => !registeredGitlabIds.has(project.id)
    )

    // Mapear a un formato más limpio
    return unregisteredProjects.map((project: GitlabProject) => ({
      id: project.id,
      name: project.name,
      path: project.path,
      description: project.description,
      visibility: project.visibility,
      // eslint-disable-next-line camelcase
      web_url: project.web_url,
      // eslint-disable-next-line camelcase
      ssh_url_to_repo: project.ssh_url_to_repo,
      // eslint-disable-next-line camelcase
      http_url_to_repo: project.http_url_to_repo,
      // eslint-disable-next-line camelcase
      created_at: project.created_at,
      // eslint-disable-next-line camelcase
      last_activity_at: project.last_activity_at
    }))
  }

  /**
   * Obtiene información detallada de un repositorio específico en GitLab
   * @param userId ID del usuario autenticado
   * @param gitlabProjectId ID del proyecto en GitLab
   * @returns Información detallada del repositorio
   */
  async getRepositoryDetails(
    userId: number,
    gitlabProjectId: number
  ): Promise<Record<string, unknown>> {
    const token = await this.tokenManager.getValidToken(userId)

    const response = await axios.get(`https://gitlab.com/api/v4/projects/${gitlabProjectId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const project = response.data
    return {
      id: project.id,
      name: project.name,
      path: project.path,
      description: project.description,
      visibility: project.visibility,
      // eslint-disable-next-line camelcase
      web_url: project.web_url,
      // eslint-disable-next-line camelcase
      ssh_url_to_repo: project.ssh_url_to_repo,
      // eslint-disable-next-line camelcase
      http_url_to_repo: project.http_url_to_repo,
      // eslint-disable-next-line camelcase
      created_at: project.created_at,
      // eslint-disable-next-line camelcase
      last_activity_at: project.last_activity_at,
      namespace: project.namespace,
      owner: project.owner
    }
  }
}
