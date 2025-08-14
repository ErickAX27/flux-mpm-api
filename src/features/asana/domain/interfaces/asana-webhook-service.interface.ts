/**
 * Interfaz para el servicio de webhooks de Asana.
 * Define los métodos necesarios para crear y manejar webhooks en Asana.
 */
export interface AsanaWebhookServiceInterface {
  /**
   * Crea un webhook en Asana para un proyecto específico.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param webhookUrl URL donde se enviarán las notificaciones del webhook
   * @returns Promise con la información del webhook creado
   */
  createWebhook(
    accessToken: string,
    projectGid: string,
    webhookUrl: string
  ): Promise<{
    gid: string
    resource: string
    target: string
    active: boolean
    created_at: string
  }>

  /**
   * Elimina un webhook existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param webhookGid GID del webhook en Asana
   * @returns Promise que se resuelve cuando el webhook se elimina exitosamente
   */
  deleteWebhook(accessToken: string, webhookGid: string): Promise<void>

  /**
   * Obtiene todos los webhooks activos para un proyecto específico.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param workspaceGid GID del workspace de Asana (opcional)
   * @returns Promise con la lista de webhooks del proyecto
   */
  getWebhooks(
    accessToken: string,
    projectGid: string,
    workspaceGid?: string
  ): Promise<
    Array<{
      gid: string
      resource: string
      target: string
      active: boolean
      created_at: string
    }>
  >
}
