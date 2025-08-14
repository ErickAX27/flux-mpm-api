/**
 * Servicio de infraestructura para manejar webhooks de Asana.
 * Implementa la lógica para crear, eliminar y obtener webhooks usando la API de Asana.
 */
import axios from 'axios'
import type { AsanaWebhookServiceInterface } from '../../domain/interfaces/asana-webhook-service.interface.js'

/**
 * Servicio para manejar webhooks de Asana
 */
export class AsanaWebhookService implements AsanaWebhookServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Crea un webhook en Asana para un proyecto específico.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param webhookUrl URL donde se enviarán las notificaciones del webhook
   * @returns Promise con la información del webhook creado
   */
  async createWebhook(
    accessToken: string,
    projectGid: string,
    webhookUrl: string
  ): Promise<{
    gid: string
    resource: string
    target: string
    active: boolean
    created_at: string
  }> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/webhooks`,
        {
          data: {
            resource: projectGid,
            target: webhookUrl
          }
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      )

      return response.data.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al crear webhook en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Elimina un webhook existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param webhookGid GID del webhook en Asana
   * @returns Promise que se resuelve cuando el webhook se elimina exitosamente
   */
  async deleteWebhook(accessToken: string, webhookGid: string): Promise<void> {
    try {
      await axios.delete(`${this.baseUrl}/webhooks/${webhookGid}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al eliminar webhook en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Obtiene todos los webhooks activos para un proyecto específico.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param workspaceGid GID del workspace de Asana (opcional)
   * @returns Promise con la lista de webhooks del proyecto
   */
  async getWebhooks(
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
  > {
    try {
      let url = `${this.baseUrl}/webhooks?resource=${projectGid}`
      if (workspaceGid) {
        url += `&workspace=${workspaceGid}`
      }

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      return response.data.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener webhooks de Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }
}
