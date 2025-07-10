import { Project, ProjectFilters } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import ProjectModel from '#models/project'

/**
 * Repositorio para operaciones de lectura de proyectos
 */
export class ProjectRepository implements ProjectRepositoryPort {
  /**
   * Obtiene todos los proyectos activos (no eliminados)
   * @param filters - Filtros opcionales para la búsqueda
   * @returns Lista de proyectos activos
   */
  async findAll(filters?: ProjectFilters): Promise<Project[]> {
    const query = ProjectModel.query().whereNull('deleted_at')

    if (filters?.status) {
      query.where('status', filters.status)
    }

    if (filters?.workspaceId) {
      query.where('workspaceId', filters.workspaceId)
    }

    return await query
  }

  /**
   * Obtiene un proyecto activo por su ID
   * @param id - ID del proyecto a buscar
   * @returns Proyecto encontrado o null si no existe o está eliminado
   */
  async findById(id: number): Promise<Project | null> {
    return await ProjectModel.query().where('id', id).whereNull('deleted_at').first()
  }

  // Métodos no utilizados en este repositorio
  /**
   * Método no implementado en este repositorio
   */
  async create(): Promise<Project> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   */
  async update(): Promise<Project> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   */
  async delete(): Promise<void> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   */
  async findByName(): Promise<Project | null> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   */
  async updateAutoSync(): Promise<Project> {
    throw new Error('Método no implementado en este repositorio')
  }
}
