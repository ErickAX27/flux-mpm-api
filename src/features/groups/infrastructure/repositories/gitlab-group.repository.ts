import { GitlabGroupRepositoryPort } from '../../domain/ports/gitlab-group.port.js'
import { GitlabGroup, GitlabGroupFilters } from '../../domain/interfaces/gitlab-group.interface.js'
import GitlabGroupModel from '#models/gitlab_group'

/**
 * Implementación del repositorio de grupos de GitLab
 * Maneja las operaciones de base de datos para grupos de GitLab
 */
export class GitlabGroupRepository implements GitlabGroupRepositoryPort {
  /**
   * Crea un nuevo grupo de GitLab
   * @param {GitlabGroup} group - Datos del grupo a crear
   * @returns {Promise<GitlabGroup>} Grupo creado
   */
  async create(group: GitlabGroup): Promise<GitlabGroup> {
    const groupData = {
      ...group,
      gitlabId: group.gitlabId || undefined
    }
    const createdGroup = await GitlabGroupModel.create(groupData)
    return this.mapToInterface(createdGroup)
  }

  /**
   * Obtiene todos los grupos con filtros opcionales
   * @param {GitlabGroupFilters} filters - Filtros opcionales
   * @returns {Promise<GitlabGroup[]>} Lista de grupos
   */
  async findAll(filters?: GitlabGroupFilters): Promise<GitlabGroup[]> {
    const query = GitlabGroupModel.query()

    if (filters?.workspaceId) {
      query.where('workspaceId', filters.workspaceId)
    }

    if (filters?.parentGroupId !== undefined && filters.parentGroupId !== null) {
      query.where('parentGroupId', filters.parentGroupId)
    }

    const groups = await query.preload('workspace').exec()
    return groups.map((group) => this.mapToInterface(group))
  }

  /**
   * Obtiene un grupo por su ID
   * @param {number} id - ID del grupo
   * @returns {Promise<GitlabGroup | null>} Grupo encontrado o null
   */
  async findById(id: number): Promise<GitlabGroup | null> {
    const group = await GitlabGroupModel.find(id)
    if (!group) return null

    await group.load('workspace')
    return this.mapToInterface(group)
  }

  /**
   * Actualiza un grupo
   * @param {number} id - ID del grupo a actualizar
   * @param {Partial<GitlabGroup>} group - Datos a actualizar
   * @returns {Promise<GitlabGroup>} Grupo actualizado
   */
  async update(id: number, group: Partial<GitlabGroup>): Promise<GitlabGroup> {
    const existingGroup = await GitlabGroupModel.findOrFail(id)
    existingGroup.merge(group)
    await existingGroup.save()

    await existingGroup.load('workspace')
    return this.mapToInterface(existingGroup)
  }

  /**
   * Elimina un grupo (soft delete)
   * @param {number} id - ID del grupo a eliminar
   * @returns {Promise<void>}
   */
  async delete(id: number): Promise<void> {
    const group = await GitlabGroupModel.findOrFail(id)
    await group.delete()
  }

  /**
   * Obtiene un grupo por su nombre en un workspace específico
   * @param {string} name - Nombre del grupo
   * @param {number} workspaceId - ID del workspace
   * @returns {Promise<GitlabGroup | null>} Grupo encontrado o null
   */
  async findByName(name: string, workspaceId: number): Promise<GitlabGroup | null> {
    const group = await GitlabGroupModel.query()
      .where('name', name)
      .where('workspaceId', workspaceId)
      .first()

    if (!group) return null

    await group.load('workspace')
    return this.mapToInterface(group)
  }

  /**
   * Obtiene un grupo por su GitLab ID
   * @param {number} gitlabId - GitLab ID del grupo
   * @returns {Promise<GitlabGroup | null>} Grupo encontrado o null
   */
  async findByGitlabId(gitlabId: number): Promise<GitlabGroup | null> {
    const group = await GitlabGroupModel.query().where('gitlabId', gitlabId).first()

    if (!group) return null

    await group.load('workspace')
    return this.mapToInterface(group)
  }

  /**
   * Obtiene todos los grupos de un workspace con sus subgrupos
   * @param {number} workspaceId - ID del workspace
   * @returns {Promise<GitlabGroup[]>} Lista de grupos con subgrupos
   */
  async findWithSubgroups(workspaceId: number): Promise<GitlabGroup[]> {
    const groups = await GitlabGroupModel.query()
      .where('workspaceId', workspaceId)
      .whereNull('parentGroupId')
      .preload('workspace')
      .preload('subGroups', (query) => {
        query.preload('subGroups', (subQuery) => {
          subQuery.preload('subGroups')
        })
      })
      .exec()

    return groups.map((group) => this.mapToInterfaceWithSubgroups(group))
  }

  /**
   * Mapea el modelo de Lucid a la interfaz de dominio
   * @param model - Modelo de Lucid
   * @returns Interfaz de dominio
   * @private
   */
  private mapToInterface(model: GitlabGroupModel): GitlabGroup {
    return {
      id: model.id,
      name: model.name,
      gitlabId: model.gitlabId,
      path: model.path,
      description: model.description,
      visibility: model.visibility as 'private' | 'public' | 'internal',
      parentGroupId: model.parentGroupId,
      workspaceId: model.workspaceId,
      createdAt: model.createdAt,
      updatedAt: model.updatedAt,
      deletedAt: model.deletedAt,
      workspace: model.workspace
        ? {
            id: model.workspace.id,
            name: model.workspace.name,
            workspaceGid: model.workspace.workspaceGid,
            userId: model.workspace.userId
          }
        : undefined
    }
  }

  /**
   * Mapea el modelo de Lucid a la interfaz de dominio incluyendo subgrupos
   * @param model - Modelo de Lucid
   * @returns Interfaz de dominio con subgrupos
   * @private
   */
  private mapToInterfaceWithSubgroups(model: GitlabGroupModel): GitlabGroup {
    const baseGroup = this.mapToInterface(model)

    if (model.subGroups && model.subGroups.length > 0) {
      baseGroup.subGroups = model.subGroups.map((subGroup: GitlabGroupModel) =>
        this.mapToInterfaceWithSubgroups(subGroup)
      )
    }

    return baseGroup
  }
}
