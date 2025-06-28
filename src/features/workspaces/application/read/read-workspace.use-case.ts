import { ReadWorkspacePort } from '../../domain/ports/workspace.ports.js'
import { Workspace, WorkspaceFilters } from '../../domain/interfaces/workspace.interface.js'

/**
 * Caso de uso para la lectura de workspaces
 * Maneja la lógica de negocio para obtener uno o todos los workspaces
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class ReadWorkspaceUseCase
 */
export class ReadWorkspaceUseCase {
  /**
   * Constructor del caso de uso de lectura de workspaces
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param workspaceRepository - Repositorio que maneja las operaciones de persistencia de workspaces
   */
  constructor(private readonly workspaceRepository: ReadWorkspacePort) {}

  /**
   * Ejecuta el caso de uso para obtener todos los workspaces activos
   * @param filters - Filtros opcionales para la búsqueda
   * @returns Promise<Workspace[]> - Lista de workspaces no eliminados
   */
  async findAll(filters?: WorkspaceFilters): Promise<Workspace[]> {
    const workspaces = await this.workspaceRepository.findAll(filters)
    return workspaces.filter((workspace) => !workspace.deletedAt)
  }

  /**
   * Ejecuta el caso de uso para obtener un workspace por su ID
   * Solo retorna workspaces que no han sido eliminados
   * @param id - Identificador del workspace a buscar
   * @returns Promise<Workspace | null> - Workspace encontrado o null si no existe o está eliminado
   */
  async findById(id: number): Promise<Workspace | null> {
    const workspace = await this.workspaceRepository.findById(id)
    if (!workspace || workspace.deletedAt) {
      return null
    }
    return workspace
  }
}
