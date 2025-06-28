import { ReadWorkspacePort } from '../../domain/ports/workspace.ports.js'
import { Workspace, WorkspaceFilters } from '../../domain/interfaces/workspace.interface.js'
import AsanaWorkspace from '#models/asana_workspace'

/**
 * Implementación del repositorio para la lectura de workspaces
 */
export class WorkspaceRepository implements ReadWorkspacePort {
  /**
   * Obtiene todos los workspaces
   * @param filters - Filtros opcionales para la búsqueda
   * @returns Promise<Workspace[]> - Lista de workspaces
   */
  async findAll(filters?: WorkspaceFilters): Promise<Workspace[]> {
    const query = AsanaWorkspace.query().whereNull('deleted_at')

    if (filters?.userId) {
      query.where('userId', filters.userId)
    }

    return await query
  }

  /**
   * Obtiene un workspace por su ID
   * @param id - ID del workspace a buscar
   * @returns Promise<Workspace | null> - Workspace encontrado o null
   */
  async findById(id: number): Promise<Workspace | null> {
    return await AsanaWorkspace.find(id)
  }
}
