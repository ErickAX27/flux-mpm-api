import { CreateWorkspacePort } from '../../domain/ports/workspace.ports.js'
import { Workspace } from '../../domain/interfaces/workspace.interface.js'

/**
 * Caso de uso para la creación de workspaces
 * Maneja la lógica de negocio para crear un nuevo workspace
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class CreateWorkspaceUseCase
 */
export class CreateWorkspaceUseCase {
  /**
   * Constructor del caso de uso de creación de workspaces
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param workspaceRepository - Repositorio que maneja las operaciones de persistencia de workspaces
   */
  constructor(private readonly workspaceRepository: CreateWorkspacePort) {}

  /**
   * Ejecuta el caso de uso para crear un nuevo workspace
   * @param workspace - Datos del workspace a crear
   * @returns Promise<Workspace> - Workspace creado
   */
  async execute(workspace: Workspace): Promise<Workspace> {
    return await this.workspaceRepository.create(workspace)
  }
}
