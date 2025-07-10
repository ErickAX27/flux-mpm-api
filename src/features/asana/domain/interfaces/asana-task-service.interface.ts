/**
 * Interfaz para el servicio de tareas de Asana.
 * Define los métodos necesarios para crear y actualizar tareas en Asana.
 */
export interface AsanaTaskServiceInterface {
  /**
   * Crea una nueva tarea en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param taskName Nombre de la tarea
   * @param taskDescription Descripción de la tarea
   * @param assigneeGid GID del usuario que será el assignee de la tarea
   * @param parentTaskGid GID de la tarea padre (opcional)
   * @returns Promise con el GID de la tarea creada
   */
  createTask(
    accessToken: string,
    projectGid: string,
    taskName: string,
    taskDescription: string,
    assigneeGid?: string,
    parentTaskGid?: string
  ): Promise<string>

  /**
   * Actualiza una tarea existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param taskGid GID de la tarea en Asana
   * @param taskName Nuevo nombre de la tarea
   * @param taskDescription Nueva descripción de la tarea
   * @param completed Indica si la tarea debe marcarse como completada (opcional)
   * @returns Promise con el GID de la tarea actualizada
   */
  updateTask(
    accessToken: string,
    taskGid: string,
    taskName: string,
    taskDescription: string,
    completed?: boolean
  ): Promise<string>

  /**
   * Obtiene todas las tareas de un proyecto en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @returns Promise con la lista de tareas del proyecto
   */
  getProjectTasks(
    accessToken: string,
    projectGid: string
  ): Promise<Array<{ gid: string; name: string; notes: string; parent?: string }>>

  /**
   * Obtiene todas las tareas de un objetivo/epic en Asana.
   * @param accessToken Token de acceso de Asana
   * @param objectiveGid GID del objetivo/epic en Asana
   * @returns Promise con la lista de tareas del objetivo
   */
  getObjectiveTasks(
    accessToken: string,
    objectiveGid: string
  ): Promise<Array<{ gid: string; name: string; notes: string; parent?: string }>>

  /**
   * Obtiene los detalles de una tarea individual en Asana por su GID.
   * @param accessToken Token de acceso de Asana
   * @param taskGid GID de la tarea en Asana
   * @returns Promise con los detalles de la tarea
   */
  getTaskByGid(
    accessToken: string,
    taskGid: string
  ): Promise<{
    gid: string
    name: string
    notes: string
    completed: boolean
    due_on?: string
    assignee?: { gid: string; name: string }
  }>
}
