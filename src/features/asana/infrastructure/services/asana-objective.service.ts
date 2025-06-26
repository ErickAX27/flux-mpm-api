/**
 * Servicio de infraestructura para manejar operaciones de objetivos/epics en Asana.
 * Implementa la lógica para crear y actualizar objetivos usando la API de Asana.
 */
import axios from 'axios'
import type { AsanaObjectiveServiceInterface } from '../../domain/interfaces/asana-objective-service.interface.js'
import { AsanaTaskInterface } from '../../domain/interfaces/asana-task.interface.js'

/**
 * Servicio para manejar objetivos/epics en Asana
 */
export class AsanaObjectiveService implements AsanaObjectiveServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Crea un nuevo objetivo/epic en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param objectiveName Nombre del objetivo
   * @param objectiveDescription Descripción del objetivo
   * @param assigneeGid GID del usuario que será el assignee del objetivo
   * @returns Promise con el GID del objetivo creado
   */
  async createObjective(
    accessToken: string,
    projectGid: string,
    objectiveName: string,
    objectiveDescription: string,
    assigneeGid?: string
  ): Promise<string> {
    try {
      const taskData: Record<string, unknown> = {
        name: objectiveName,
        notes: objectiveDescription,
        projects: [projectGid]
      }

      // Si se proporciona un assignee, lo asignamos
      if (assigneeGid) {
        taskData.assignee = assigneeGid
      }

      const response = await axios.post(
        `${this.baseUrl}/tasks`,
        {
          data: taskData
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
          `Error al crear objetivo en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Actualiza un objetivo/epic existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param objectiveGid GID del objetivo en Asana
   * @param objectiveName Nuevo nombre del objetivo
   * @param objectiveDescription Nueva descripción del objetivo
   * @returns Promise con el GID del objetivo actualizado
   */
  async updateObjective(
    accessToken: string,
    objectiveGid: string,
    objectiveName: string,
    objectiveDescription: string
  ): Promise<string> {
    try {
      const response = await axios.put(
        `${this.baseUrl}/tasks/${objectiveGid}`,
        {
          data: {
            name: objectiveName,
            notes: objectiveDescription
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
          `Error al actualizar objetivo en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Obtiene todos los objetivos/epics de un proyecto en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @returns Promise con la lista de objetivos del proyecto
   */
  async getProjectObjectives(
    accessToken: string,
    projectGid: string
  ): Promise<Array<{ gid: string; name: string; notes: string }>> {
    try {
      const response = await axios.get(`${this.baseUrl}/projects/${projectGid}/tasks`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        params: {
          resourceSubtype: 'epic',
          optFields: 'gid,name,notes'
        }
      })

      return response.data.data.map((task: AsanaTaskInterface) => ({
        gid: task.gid,
        name: task.name,
        notes: task.notes || ''
      }))
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener objetivos del proyecto en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }
}
