/**
 * Servicio de infraestructura para manejar operaciones de workspaces en Asana.
 * Implementa la lógica para obtener workspaces usando la API de Asana.
 */
import axios from 'axios'
import type { AsanaWorkspaceServiceInterface } from '../../domain/interfaces/asana-workspace-service.interface.js'

/**
 * Servicio para manejar operaciones de workspaces en Asana
 */
export class AsanaWorkspaceService implements AsanaWorkspaceServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Obtiene todos los workspaces disponibles para un usuario autenticado
   * @param accessToken Token de acceso de Asana
   * @returns Promise con la lista de workspaces disponibles
   */
  async getWorkspaces(
    accessToken: string
  ): Promise<Array<{ gid: string; name: string; resourceType: string }>> {
    try {
      const response = await axios.get(`${this.baseUrl}/workspaces`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        params: {
          optFields: 'gid,name,resource_type'
        }
      })

      const workspaces = response.data.data as Array<{
        gid: string
        name: string
        resource_type: string
      }>

      return workspaces.map((workspace) => ({
        gid: workspace.gid,
        name: workspace.name,
        resourceType: workspace.resource_type
      }))
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener workspaces de Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }
}
