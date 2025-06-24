/**
 * Servicio de infraestructura para manejar operaciones de proyectos en Asana.
 * Implementa la lógica para crear y actualizar proyectos usando la API de Asana.
 */
import axios from 'axios'
import Env from '#start/env'
import type { AsanaProjectServiceInterface } from '../../domain/interfaces/asana-project-service.interface.js'

/**
 *
 */
export class AsanaProjectService implements AsanaProjectServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Crea un nuevo proyecto en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectName Nombre del proyecto
   * @param projectDescription Descripción del proyecto
   * @param workspaceId ID del workspace de Asana
   * @returns Promise con el GID del proyecto creado
   */
  async createProject(
    accessToken: string,
    projectName: string,
    projectDescription: string,
    workspaceId: string
  ): Promise<string> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/projects`,
        {
          data: {
            name: projectName,
            notes: projectDescription,
            workspace: workspaceId
          }
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      )

      return response.data.data.gid
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al crear proyecto en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Actualiza un proyecto existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param projectName Nuevo nombre del proyecto
   * @param projectDescription Nueva descripción del proyecto
   * @returns Promise con el GID del proyecto actualizado
   */
  async updateProject(
    accessToken: string,
    projectGid: string,
    projectName: string,
    projectDescription: string
  ): Promise<string> {
    try {
      const response = await axios.put(
        `${this.baseUrl}/projects/${projectGid}`,
        {
          data: {
            name: projectName,
            notes: projectDescription
          }
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      )

      return response.data.data.gid
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al actualizar proyecto en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Verifica si un token de Asana está expirado.
   * @param expiresAt Fecha de expiración del token
   * @returns true si el token está expirado, false en caso contrario
   */
  isTokenExpired(expiresAt: string): boolean {
    const expirationDate = new Date(expiresAt)
    const currentDate = new Date()
    return currentDate >= expirationDate
  }

  /**
   * Obtiene el workspace ID configurado en las variables de entorno.
   * @returns Workspace ID de Asana
   * @throws Error si no está configurado
   */
  getWorkspaceId(): string {
    const workspaceId = Env.get('ASANA_WORKSPACE_ID')
    if (!workspaceId) {
      throw new Error('ASANA_WORKSPACE_ID no está configurado')
    }
    return workspaceId
  }
}
