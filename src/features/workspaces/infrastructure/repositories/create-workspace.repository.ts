import { CreateWorkspacePort } from '../../domain/ports/workspace.ports.js'
import { Workspace } from '../../domain/interfaces/workspace.interface.js'
import AsanaWorkspace from '#models/asana_workspace'

/**
 * Implementación del repositorio para la creación de workspaces
 */
export class WorkspaceRepository implements CreateWorkspacePort {
  /**
   * Crea un nuevo workspace en la base de datos
   * @param workspace - Datos del workspace a crear
   * @returns Promise<Workspace> - Workspace creado
   */
  async create(workspace: Workspace): Promise<Workspace> {
    const existingWorkspace = await AsanaWorkspace.query()
      .where('workspaceGid', workspace.workspaceGid)
      .where('userId', workspace.userId)
      .whereNull('deleted_at')
      .first()

    if (existingWorkspace) {
      throw new Error('Ya existe un workspace con el mismo GID para este usuario')
    }

    const newWorkspace = await AsanaWorkspace.create(workspace)
    return newWorkspace
  }
}
