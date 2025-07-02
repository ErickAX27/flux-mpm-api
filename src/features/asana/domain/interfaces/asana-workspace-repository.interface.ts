import { DateTime } from 'luxon'

/**
 * Interfaz para el repositorio de workspaces de Asana
 * Define los métodos necesarios para manejar la persistencia de workspaces de Asana
 */
export interface AsanaWorkspaceRepositoryInterface {
  /**
   * Busca un workspace por su ID local
   * @param {number} id - ID del workspace
   * @returns {Promise<AsanaWorkspace | null>} Workspace encontrado o null
   */
  findById(id: number): Promise<AsanaWorkspace | null>

  /**
   * Encuentra un workspace por el GID de Asana
   * @param {string} workspaceGid - GID del workspace en Asana
   * @returns {Promise<AsanaWorkspace | null>} Workspace encontrado o null
   */
  findByWorkspaceGid(workspaceGid: string): Promise<AsanaWorkspace | null>

  /**
   * Crea un nuevo workspace
   * @param {AsanaWorkspace} workspace - Datos del workspace a crear
   * @returns {Promise<AsanaWorkspace>} Workspace creado
   */
  create(workspace: AsanaWorkspace): Promise<AsanaWorkspace>
}

/**
 * Interfaz que define la estructura de un workspace de Asana
 */
export interface AsanaWorkspace {
  id?: number
  name: string
  workspaceGid: string
  userId: number
  deletedAt?: DateTime | null
  createdAt?: DateTime
  updatedAt?: DateTime
}
