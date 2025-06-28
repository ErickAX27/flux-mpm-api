import { DeleteWorkspacePort } from '../../domain/ports/workspace.ports.js'

/**
 * Caso de uso para la eliminación de workspaces
 * Maneja la lógica de negocio para eliminar un workspace
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class DeleteWorkspaceUseCase
 */
export class DeleteWorkspaceUseCase {
  /**
   * Constructor del caso de uso de eliminación de workspaces
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param workspaceRepository - Repositorio que maneja las operaciones de persistencia de workspaces
   */
  constructor(private readonly workspaceRepository: DeleteWorkspacePort) {}

  /**
   * Ejecuta el caso de uso para eliminar un workspace
   * @param id - ID del workspace a eliminar
   * @returns Promise<void> - Sin retorno
   */
  async execute(id: number): Promise<void> {
    await this.workspaceRepository.delete(id)
  }
}
