/**
 * Repositorio para manejar workspaces de Asana
 */
import AsanaWorkspace from '#models/asana_workspace'
import type {
  AsanaWorkspaceRepositoryInterface,
  AsanaWorkspace as AsanaWorkspaceInterface
} from '../../domain/interfaces/asana-workspace-repository.interface.js'

/**
 * Repositorio para manejar workspaces de Asana
 */
export class AsanaWorkspaceRepository implements AsanaWorkspaceRepositoryInterface {
  /**
   * Busca un workspace por su ID
   * @param {number} id - ID del workspace
   * @returns {Promise<AsanaWorkspaceInterface | null>} Workspace encontrado o null
   */
  async findById(id: number): Promise<AsanaWorkspaceInterface | null> {
    const workspace = await AsanaWorkspace.query().where('id', id).whereNull('deleted_at').first()

    return workspace ? this.mapToInterface(workspace) : null
  }

  /**
   * Busca un workspace por su GID
   * @param {string} workspaceGid - GID del workspace en Asana
   * @returns {Promise<AsanaWorkspaceInterface | null>} Workspace encontrado o null
   */
  async findByGid(workspaceGid: string): Promise<AsanaWorkspaceInterface | null> {
    const workspace = await AsanaWorkspace.query()
      .where('workspace_gid', workspaceGid)
      .whereNull('deleted_at')
      .first()

    return workspace ? this.mapToInterface(workspace) : null
  }

  /**
   * Encuentra un workspace por el GID de Asana
   * @param {string} workspaceGid - GID del workspace en Asana
   * @returns {Promise<AsanaWorkspaceInterface | null>} Workspace encontrado o null
   */
  async findByWorkspaceGid(workspaceGid: string): Promise<AsanaWorkspaceInterface | null> {
    const workspace = await AsanaWorkspace.query()
      .where('workspaceGid', workspaceGid)
      .whereNull('deleted_at')
      .first()

    return workspace ? this.mapToInterface(workspace) : null
  }

  /**
   * Crea un nuevo workspace
   * @param {AsanaWorkspaceInterface} workspace - Datos del workspace a crear
   * @returns {Promise<AsanaWorkspaceInterface>} Workspace creado
   */
  async create(workspace: AsanaWorkspaceInterface): Promise<AsanaWorkspaceInterface> {
    const newWorkspace = await AsanaWorkspace.create(workspace)
    return this.mapToInterface(newWorkspace)
  }

  /**
   * Mapea el modelo de Lucid a la interfaz del dominio
   * @param {AsanaWorkspace} workspace - Modelo de Lucid
   * @returns {AsanaWorkspaceInterface} Interfaz del dominio
   * @private
   */
  private mapToInterface(workspace: AsanaWorkspace): AsanaWorkspaceInterface {
    return {
      id: workspace.id,
      name: workspace.name,
      workspaceGid: workspace.workspaceGid,
      userId: workspace.userId,
      deletedAt: workspace.deletedAt,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt
    }
  }
}
