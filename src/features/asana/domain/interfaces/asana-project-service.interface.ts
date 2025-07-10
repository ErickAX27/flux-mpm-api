/**
 * Interfaz para el servicio de proyectos de Asana.
 * Define los métodos necesarios para crear, actualizar y obtener proyectos en Asana.
 */
export interface AsanaProjectServiceInterface {
  /**
   * Obtiene todos los proyectos de un workspace específico en Asana.
   * @param accessToken Token de acceso de Asana
   * @param workspaceId ID del workspace de Asana
   * @returns Promise con la lista de proyectos del workspace
   */
  getProjects(
    accessToken: string,
    workspaceId: string
  ): Promise<
    Array<{
      gid: string
      name: string
      notes?: string
      color?: string
      archived: boolean
      completed: boolean
      dueDate?: string
      startOn?: string
      htmlNotes?: string
      modifiedAt: string
      taskCount: number
      completedTaskCount: number
      incompleteTaskCount: number
    }>
  >

  /**
   * Crea un nuevo proyecto en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectName Nombre del proyecto
   * @param projectDescription Descripción del proyecto (opcional)
   * @param workspaceId ID del workspace de Asana
   * @param teamGid GID del team de Asana (opcional)
   * @returns Promise con el GID del proyecto creado
   */
  createProject(
    accessToken: string,
    projectName: string,
    projectDescription: string | null,
    workspaceId: string,
    teamGid?: string | null
  ): Promise<string>

  /**
   * Actualiza un proyecto existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param projectName Nuevo nombre del proyecto
   * @param projectDescription Nueva descripción del proyecto
   * @returns Promise con el GID del proyecto actualizado
   */
  updateProject(
    accessToken: string,
    projectGid: string,
    projectName: string,
    projectDescription: string
  ): Promise<string>

  /**
   * Verifica si un token de Asana está expirado.
   * @param expiresAt Fecha de expiración del token
   * @returns true si el token está expirado, false en caso contrario
   */
  isTokenExpired(expiresAt: string): boolean
}
