/**
 * Servicio de infraestructura para manejar operaciones de proyectos en Asana.
 * Implementa la lógica para crear, actualizar y obtener proyectos usando la API de Asana.
 */
import axios from 'axios'
import type { AsanaProjectServiceInterface } from '../../domain/interfaces/asana-project-service.interface.js'

/**
 * Servicio para manejar operaciones de proyectos en Asana
 */
export class AsanaProjectService implements AsanaProjectServiceInterface {
  private readonly baseUrl = 'https://app.asana.com/api/1.0'

  /**
   * Obtiene todos los proyectos de un workspace específico en Asana.
   * @param accessToken Token de acceso de Asana
   * @param workspaceId ID del workspace de Asana
   * @returns Promise con la lista de proyectos del workspace
   */
  async getProjects(
    accessToken: string,
    workspaceId: string
  ): Promise<
    Array<{
      gid: string
      name: string
      notes?: string
      color?: string
      archived: boolean
      completed: boolean
      dueDate?: string
      startOn?: string
      htmlNotes?: string
      modifiedAt: string
      taskCount: number
      completedTaskCount: number
      incompleteTaskCount: number
    }>
  > {
    try {
      const url = `${this.baseUrl}/workspaces/${workspaceId}/projects?opt_fields=gid,name,created_at,modified_at,owner.name,workspace.name,permalink_url,archived,public,color,default_view,notes`
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      const projects = response.data.data as Array<{
        gid: string
        name: string
        notes?: string
        color?: string
        archived: boolean
        completed: boolean
        due_date?: string
        start_on?: string
        html_notes?: string
        modified_at: string
        task_count: number
        completed_task_count: number
        incomplete_task_count: number
      }>

      return projects.map((project) => {
        console.error('Proyecto recibido de Asana:', project)
        return {
          gid: project.gid,
          name: project.name,
          notes: project.notes,
          color: project.color,
          archived: project.archived,
          completed: project.completed,
          dueDate: project.due_date,
          startOn: project.start_on,
          htmlNotes: project.html_notes,
          modifiedAt: project.modified_at,
          taskCount: project.task_count,
          completedTaskCount: project.completed_task_count,
          incompleteTaskCount: project.incomplete_task_count
        }
      })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Error al obtener proyectos de Asana: ${error.response?.data?.errors?.[0]?.message || error.message}`
        )
      }
      throw error
    }
  }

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
}
