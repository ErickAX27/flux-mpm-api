/**
 * Interfaz para el servicio de workspaces de Asana
 * Define los métodos necesarios para interactuar con la API de workspaces de Asana
 */
export interface AsanaWorkspaceServiceInterface {
  /**
   * Obtiene todos los workspaces disponibles para un usuario autenticado
   * @param {string} accessToken - Token de acceso de Asana
   * @returns {Promise<Array<{gid: string, name: string, resourceType: string}>>} Lista de workspaces disponibles
   */
  getWorkspaces(
    accessToken: string
  ): Promise<Array<{ gid: string; name: string; resourceType: string }>>
}
