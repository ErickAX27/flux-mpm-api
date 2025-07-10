import axios from 'axios'
import type { AsanaTeamServiceInterface } from '../../domain/interfaces/asana-team-service.interface.js'
import type {
  AsanaTeamsResponse,
  AsanaTeam
} from '../../domain/interfaces/asana-api-response.interface.js'

/**
 * Interfaz para la información de un workspace de Asana
 */
interface AsanaWorkspaceInfo {
  gid: string
  name: string
  resource_type: 'workspace'
  is_organization: boolean
}

/**
 * Servicio para manejar equipos de Asana
 */
export class AsanaTeamService implements AsanaTeamServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Obtiene información de un workspace específico
   * @param accessToken Token de acceso de Asana
   * @param workspaceGid GID del workspace
   * @returns Información del workspace
   */
  private async getWorkspaceInfo(
    accessToken: string,
    workspaceGid: string
  ): Promise<AsanaWorkspaceInfo> {
    try {
      const response = await axios.get<{ data: AsanaWorkspaceInfo }>(
        `${this.baseUrl}/workspaces/${workspaceGid}`,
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
          `Error al obtener información del workspace: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Obtiene todos los teams de un workspace de Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} workspaceGid - GID del workspace de Asana
   * @returns {Promise<Array<{ gid: string; name: string }>>} Lista de teams
   */
  async getWorkspaceTeams(
    accessToken: string,
    workspaceGid: string
  ): Promise<Array<{ gid: string; name: string }>> {
    try {
      // Primero verificamos si el workspace es una organización
      const workspaceInfo = await this.getWorkspaceInfo(accessToken, workspaceGid)

      if (!workspaceInfo.is_organization) {
        throw new Error(
          `El workspace "${workspaceInfo.name}" no es una organización de Asana. Los equipos solo están disponibles en organizaciones, no en workspaces personales.`
        )
      }

      // Si es una organización, intentamos obtener los equipos
      const response = await axios.get<AsanaTeamsResponse>(
        `${this.baseUrl}/organizations/${workspaceGid}/teams`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      )

      return response.data.data.map((team: AsanaTeam) => ({
        gid: team.gid,
        name: team.name
      }))
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.errors?.[0]?.message || error.message

        // Manejo específico de errores comunes
        if (error.response?.status === 403) {
          throw new Error(
            'No tienes permisos para acceder a los equipos de esta organización. Verifica que tu usuario tenga permisos de administrador o miembro con acceso a equipos.'
          )
        } else if (error.response?.status === 404) {
          throw new Error(
            'No se encontró la organización especificada. Verifica que el GID del workspace sea correcto.'
          )
        } else {
          throw new Error(`Error al obtener equipos del workspace en Asana: ${errorMessage}`)
        }
      }

      // Si es un error que ya manejamos (como el de workspace no es organización)
      if (error instanceof Error && error.message.includes('no es una organización')) {
        throw error
      }

      throw error
    }
  }

  /**
   * Verifica si un workspace es una organización y puede tener equipos
   * @param accessToken Token de acceso de Asana
   * @param workspaceGid GID del workspace
   * @returns true si es una organización, false en caso contrario
   */
  async isWorkspaceOrganization(accessToken: string, workspaceGid: string): Promise<boolean> {
    try {
      const workspaceInfo = await this.getWorkspaceInfo(accessToken, workspaceGid)
      return workspaceInfo.is_organization
    } catch (error) {
      console.error('Error al verificar si el workspace es una organización:', error)
      return false
    }
  }
}
