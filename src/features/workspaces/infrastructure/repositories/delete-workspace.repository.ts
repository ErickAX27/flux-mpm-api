import { DeleteWorkspacePort } from '../../domain/ports/workspace.ports.js'
import AsanaWorkspace from '#models/asana_workspace'

/**
 * Implementación del repositorio para la eliminación de workspaces
 */
export class WorkspaceRepository implements DeleteWorkspacePort {
  /**
   * Elimina un workspace de la base de datos (soft delete)
   * @param id - ID del workspace a eliminar
   * @returns Promise<void> - Sin retorno
   */
  async delete(id: number): Promise<void> {
    const workspace = await AsanaWorkspace.findOrFail(id)
    await workspace.delete()
  }
}
