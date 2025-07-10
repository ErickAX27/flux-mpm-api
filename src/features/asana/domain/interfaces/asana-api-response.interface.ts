/**
 * Interfaces para las respuestas de la API de Asana
 */

/**
 * Interfaz para un equipo de Asana
 */
export interface AsanaTeam {
  gid: string
  resource_type: 'team'
  name: string
}

/**
 * Interfaz para la información de paginación de Asana
 */
export interface AsanaNextPage {
  offset: string
  path: string
  uri: string
}

/**
 * Interfaz para la respuesta paginada de equipos de Asana
 */
export interface AsanaTeamsResponse {
  data: AsanaTeam[]
  next_page?: AsanaNextPage
}

/**
 * Interfaz para un usuario de Asana
 */
export interface AsanaUser {
  gid: string
  name: string
  email: string
}

/**
 * Interfaz para la respuesta paginada de usuarios de Asana
 */
export interface AsanaUsersResponse {
  data: AsanaUser[]
  next_page?: AsanaNextPage
}

/**
 * Interfaz para un proyecto de Asana
 */
export interface AsanaProject {
  gid: string
  name: string
  description?: string
  notes?: string
  color?: string
  archived?: boolean
  completed?: boolean
  due_date?: string
  start_on?: string
  html_notes?: string
  modified_at?: string
  task_count?: number
  completed_task_count?: number
  incomplete_task_count?: number
  team?: {
    gid: string
    name: string
  }
}

/**
 * Interfaz para la respuesta paginada de proyectos de Asana
 */
export interface AsanaProjectsResponse {
  data: AsanaProject[]
  next_page?: AsanaNextPage
}

/**
 * Interfaz para un workspace de Asana
 */
export interface AsanaWorkspace {
  gid: string
  name: string
  resource_type: 'workspace'
  is_organization: boolean
}

/**
 * Interfaz para la respuesta paginada de workspaces de Asana
 */
export interface AsanaWorkspacesResponse {
  data: AsanaWorkspace[]
  next_page?: AsanaNextPage
}
