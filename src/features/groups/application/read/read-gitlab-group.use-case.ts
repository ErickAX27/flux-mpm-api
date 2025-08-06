import { GitlabGroupRepositoryPort } from '../../domain/ports/gitlab-group.port.js'
import { GitlabGroup, GitlabGroupFilters } from '../../domain/interfaces/gitlab-group.interface.js'

/**
 * Caso de uso para la lectura de grupos de GitLab
 * Maneja la lógica de negocio para obtener grupos, tanto individuales como listas
 */
export class ReadGitlabGroupUseCase {
  /**
   * Constructor del caso de uso
   * @param {GitlabGroupRepositoryPort} gitlabGroupRepository - Repositorio de grupos de GitLab
   */
  constructor(private readonly gitlabGroupRepository: GitlabGroupRepositoryPort) {}

  /**
   * Obtiene todos los grupos de un workspace con sus subgrupos
   * @param {number} workspaceId - ID del workspace
   * @returns {Promise<GitlabGroup[]>} Lista de grupos con subgrupos
   */
  async findAllWithSubgroups(workspaceId: number): Promise<GitlabGroup[]> {
    return await this.gitlabGroupRepository.findWithSubgroups(workspaceId)
  }

  /**
   * Obtiene todos los grupos con filtros opcionales
   * @param {GitlabGroupFilters} filters - Filtros opcionales
   * @returns {Promise<GitlabGroup[]>} Lista de grupos
   */
  async findAll(filters?: GitlabGroupFilters): Promise<GitlabGroup[]> {
    return await this.gitlabGroupRepository.findAll(filters)
  }

  /**
   * Obtiene un grupo por su ID
   * @param {number} id - ID del grupo
   * @returns {Promise<GitlabGroup | null>} Grupo encontrado o null
   */
  async findById(id: number): Promise<GitlabGroup | null> {
    return await this.gitlabGroupRepository.findById(id)
  }

  /**
   * Obtiene un grupo por su GitLab ID
   * @param {number} gitlabId - GitLab ID del grupo
   * @returns {Promise<GitlabGroup | null>} Grupo encontrado o null
   */
  async findByGitlabId(gitlabId: number): Promise<GitlabGroup | null> {
    return await this.gitlabGroupRepository.findByGitlabId(gitlabId)
  }

  /**
   * Obtiene un grupo por su nombre en un workspace específico
   * @param {string} name - Nombre del grupo
   * @param {number} workspaceId - ID del workspace
   * @returns {Promise<GitlabGroup | null>} Grupo encontrado o null
   */
  async findByName(name: string, workspaceId: number): Promise<GitlabGroup | null> {
    return await this.gitlabGroupRepository.findByName(name, workspaceId)
  }
}
