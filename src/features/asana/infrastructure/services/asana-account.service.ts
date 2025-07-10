/**
 * Servicio de infraestructura para manejar operaciones de cuentas de Asana.
 * Implementa la lógica para obtener información de usuarios usando la API de Asana.
 */
import axios from 'axios'
import type { AsanaAccountServiceInterface } from '../../domain/interfaces/asana-account-service.interface.js'
import type {
  AsanaUsersResponse,
  AsanaUser
} from '../../domain/interfaces/asana-api-response.interface.js'

/**
 * Servicio para manejar cuentas de usuarios en Asana
 */
export class AsanaAccountService implements AsanaAccountServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Obtiene el GID de un usuario de Asana por su email
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} email - Email del usuario a buscar
   * @returns {Promise<string>} GID del usuario en Asana
   * @throws {Error} Si el usuario no existe en Asana
   */
  async getUserGidByEmail(accessToken: string, email: string): Promise<string> {
    try {
      const response = await axios.get<AsanaUsersResponse>(`${this.baseUrl}/users`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        params: {
          optFields: 'gid,email'
        }
      })

      const users = response.data.data
      const user = users.find((u: AsanaUser) => u.email === email)

      if (!user) {
        throw new Error(`No se encontró un usuario de Asana con el email: ${email}`)
      }

      return user.gid
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener GID de usuario en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Verifica si un usuario existe en Asana por su email.
   * @param accessToken Token de acceso de Asana
   * @param email Email del usuario de Asana
   * @returns Promise con true si el usuario existe, false en caso contrario
   */
  async userExistsByEmail(accessToken: string, email: string): Promise<boolean> {
    try {
      await this.getUserGidByEmail(accessToken, email)
      return true
    } catch (error) {
      if (error.message.includes('No se encontró un usuario de Asana')) {
        return false
      }
      throw error
    }
  }

  /**
   * Obtiene todos los usuarios del workspace de Asana, excluyendo los GIDs ya registrados
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} workspaceGid - GID del workspace de Asana
   * @param {string[]} excludedGids - Lista de GIDs ya registrados que se deben excluir
   * @returns {Promise<Array<{gid: string, name: string, email: string}>>} Lista de usuarios disponibles
   */
  async getWorkspaceUsers(
    accessToken: string,
    workspaceGid: string,
    excludedGids: string[] = []
  ): Promise<Array<{ gid: string; name: string; email: string }>> {
    try {
      const response = await axios.get<AsanaUsersResponse>(`${this.baseUrl}/users`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        params: {
          workspace: workspaceGid,
          optFields: 'gid,name,email'
        }
      })

      const users = response.data.data

      // Filtrar usuarios excluyendo los GIDs ya registrados
      return users.filter((user: AsanaUser) => !excludedGids.includes(user.gid))
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener usuarios del workspace en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }
}
