import { Workspace, WorkspaceFilters } from '../interfaces/workspace.interface.js'

/**
 * Puerto para la creación de workspaces
 */
export interface CreateWorkspacePort {
  create(workspace: Workspace): Promise<Workspace>
}

/**
 * Puerto para la lectura de workspaces
 */
export interface ReadWorkspacePort {
  findAll(filters?: WorkspaceFilters): Promise<Workspace[]>
  findById(id: number): Promise<Workspace | null>
}

/**
 * Puerto para la actualización de workspaces
 */
export interface UpdateWorkspacePort {
  update(id: number, workspace: Partial<Workspace>): Promise<Workspace>
}

/**
 * Puerto para la eliminación de workspaces
 */
export interface DeleteWorkspacePort {
  delete(id: number): Promise<void>
}
