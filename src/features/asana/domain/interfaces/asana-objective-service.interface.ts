/**
 * Interfaz para el servicio de objetivos de Asana.
 * Define los métodos necesarios para crear y actualizar objetivos/epics en Asana.
 */
export interface AsanaObjectiveServiceInterface {
  /**
   * Crea un nuevo objetivo/epic en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param objectiveName Nombre del objetivo
   * @param objectiveDescription Descripción del objetivo
   * @param assigneeGid GID del usuario que será el assignee del objetivo
   * @returns Promise con el GID del objetivo creado
   */
  createObjective(
    accessToken: string,
    projectGid: string,
    objectiveName: string,
    objectiveDescription: string,
    assigneeGid?: string
  ): Promise<string>

  /**
   * Actualiza un objetivo/epic existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param objectiveGid GID del objetivo en Asana
   * @param objectiveName Nuevo nombre del objetivo
   * @param objectiveDescription Nueva descripción del objetivo
   * @returns Promise con el GID del objetivo actualizado
   */
  updateObjective(
    accessToken: string,
    objectiveGid: string,
    objectiveName: string,
    objectiveDescription: string
  ): Promise<string>

  /**
   * Obtiene todos los objetivos/epics de un proyecto en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @returns Promise con la lista de objetivos del proyecto
   */
  getProjectObjectives(
    accessToken: string,
    projectGid: string
  ): Promise<Array<{ gid: string; name: string; notes: string }>>
}
