/**
 * Servicio de infraestructura para manejar operaciones de tareas en Asana.
 * Implementa la lógica para crear y actualizar tareas usando la API de Asana.
 */
import axios from 'axios'
import type { AsanaTaskServiceInterface } from '../../domain/interfaces/asana-task-service.interface.js'

/**
 * Tipo para las tareas de Asana utilizadas en los métodos de este servicio.
 */
interface AsanaTask {
  gid: string
  name: string
  notes: string
  parent?: { gid: string }
}

/**
 * Servicio para manejar tareas en Asana
 */
export class AsanaTaskService implements AsanaTaskServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Crea una nueva tarea en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param taskName Nombre de la tarea
   * @param taskDescription Descripción de la tarea
   * @param assigneeGid GID del usuario que será el assignee de la tarea
   * @param parentTaskGid GID de la tarea padre (opcional)
   * @param dueOn Fecha de entrega de la tarea (opcional)
   * @returns Promise con el GID de la tarea creada
   */
  async createTask(
    accessToken: string,
    projectGid: string,
    taskName: string,
    taskDescription: string,
    assigneeGid?: string,
    parentTaskGid?: string,
    dueOn?: string // <--- nuevo parámetro opcional
  ): Promise<string> {
    try {
      const taskData: Record<string, unknown> = {
        name: taskName,
        notes: taskDescription,
        projects: [projectGid]
      }

      // Agregar assignee si se proporciona
      if (assigneeGid) {
        taskData.assignee = assigneeGid
      }

      // Agregar tarea padre si se proporciona
      if (parentTaskGid) {
        taskData.parent = parentTaskGid
      }

      // Agregar due_on si se proporciona
      if (dueOn) {
        // eslint-disable-next-line camelcase
        taskData.due_on = dueOn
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
          `Error al crear tarea en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Actualiza una tarea existente en Asana.
   * @param accessToken Token de acceso de Asana
   * @param taskGid GID de la tarea en Asana
   * @param taskName Nuevo nombre de la tarea
   * @param taskDescription Nueva descripción de la tarea
   * @param completed Indica si la tarea debe marcarse como completada (opcional)
   * @returns Promise con el GID de la tarea actualizada
   */
  async updateTask(
    accessToken: string,
    taskGid: string,
    taskName: string,
    taskDescription: string,
    completed?: boolean // <--- nuevo parámetro opcional
  ): Promise<string> {
    try {
      const data: Record<string, unknown> = {
        name: taskName,
        notes: taskDescription
      }
      if (typeof completed === 'boolean') {
        data.completed = completed
      }
      const response = await axios.put(
        `${this.baseUrl}/tasks/${taskGid}`,
        {
          data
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
          `Error al actualizar tarea en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Obtiene todas las tareas de un proyecto en Asana.
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @returns Promise con la lista de tareas del proyecto
   */
  async getProjectTasks(
    accessToken: string,
    projectGid: string
  ): Promise<Array<{ gid: string; name: string; notes: string; parent?: string }>> {
    try {
      const response = await axios.get(`${this.baseUrl}/projects/${projectGid}/tasks`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },

        params: {
          // eslint-disable-next-line camelcase
          opt_fields: 'gid,name,notes,parent'
        }
      })

      return response.data.data.map((task: AsanaTask) => ({
        gid: task.gid,
        name: task.name,
        notes: task.notes || '',
        parent: task.parent?.gid
      }))
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener tareas del proyecto en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Obtiene todas las tareas de un objetivo/epic en Asana.
   * @param accessToken Token de acceso de Asana
   * @param objectiveGid GID del objetivo/epic en Asana
   * @returns Promise con la lista de tareas del objetivo
   */
  async getObjectiveTasks(
    accessToken: string,
    objectiveGid: string
  ): Promise<Array<{ gid: string; name: string; notes: string; parent?: string }>> {
    try {
      const response = await axios.get(`${this.baseUrl}/tasks/${objectiveGid}/subtasks`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },

        params: {
          // eslint-disable-next-line camelcase
          opt_fields: 'gid,name,notes,parent'
        }
      })

      return response.data.data.map((task: AsanaTask) => ({
        gid: task.gid,
        name: task.name,
        notes: task.notes || '',
        parent: task.parent?.gid
      }))
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener tareas del objetivo en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

  /**
   * Obtiene los detalles de una tarea individual en Asana por su GID.
   * @param accessToken Token de acceso de Asana
   * @param taskGid GID de la tarea en Asana
   * @returns Promise con los detalles de la tarea
   */
  async getTaskByGid(
    accessToken: string,
    taskGid: string
  ): Promise<{
    gid: string
    name: string
    notes: string
    completed: boolean
    due_on?: string
    assignee?: { gid: string; name: string }
  }> {
    try {
      const response = await axios.get(`${this.baseUrl}/tasks/${taskGid}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        params: {
          // eslint-disable-next-line camelcase
          opt_fields: 'gid,name,notes,completed,due_on,assignee.gid,assignee.name'
        }
      })
      return response.data.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener detalles de la tarea en Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }
}
