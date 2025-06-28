/**
 * Interfaz para el servicio de cuentas de Asana.
 * Define los métodos necesarios para obtener información de usuarios de Asana.
 */
export interface AsanaAccountServiceInterface {
  /**
   * Obtiene el GID de un usuario de Asana por su email.
   * @param accessToken Token de acceso de Asana
   * @param email Email del usuario de Asana
   * @returns Promise con el GID del usuario de Asana
   * @throws {Error} Si el usuario no existe o no se puede encontrar
   */
  getUserGidByEmail(accessToken: string, email: string): Promise<string>

  /**
   * Verifica si un usuario existe en Asana por su email.
   * @param accessToken Token de acceso de Asana
   * @param email Email del usuario de Asana
   * @returns Promise con true si el usuario existe, false en caso contrario
   */
  userExistsByEmail(accessToken: string, email: string): Promise<boolean>

  /**
   * Obtiene todos los usuarios del workspace de Asana, excluyendo los GIDs ya registrados
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} workspaceGid - GID del workspace de Asana
   * @param {string[]} excludedGids - Lista de GIDs ya registrados que se deben excluir
   * @returns {Promise<Array<{gid: string, name: string, email: string}>>} Lista de usuarios disponibles
   */
  getWorkspaceUsers(
    accessToken: string,
    workspaceGid: string,
    excludedGids?: string[]
  ): Promise<Array<{ gid: string; name: string; email: string }>>
}
