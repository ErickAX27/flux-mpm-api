export interface AsanaTeamServiceInterface {
  /**
   * Obtiene todos los teams de un workspace de Asana
   * @param accessToken Token de acceso de Asana
   * @param workspaceGid GID del workspace de Asana
   * @returns Promise con la lista de teams
   */
  getWorkspaceTeams(
    accessToken: string,
    workspaceGid: string
  ): Promise<Array<{ gid: string; name: string }>>

  /**
   * Verifica si un workspace es una organización y puede tener equipos
   * @param accessToken Token de acceso de Asana
   * @param workspaceGid GID del workspace
   * @returns true si es una organización, false en caso contrario
   */
  isWorkspaceOrganization(accessToken: string, workspaceGid: string): Promise<boolean>
}
