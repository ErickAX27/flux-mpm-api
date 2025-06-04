import { Project, ProjectFilters } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'

/**
 * Caso de uso para la lectura de proyectos
 * Maneja la lógica de negocio para obtener proyectos
 */
export class ReadProjectUseCase {
  /**
   * Constructor del caso de uso
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos para realizar operaciones de base de datos
   */
  constructor(private readonly projectRepository: ProjectRepositoryPort) {}

  /**
   * Obtiene todos los proyectos con filtros opcionales
   * @param {ProjectFilters} [filters] - Filtros para la búsqueda de proyectos
   * @returns {Promise<Project[]>} Lista de proyectos
   */
  async findAll(filters?: ProjectFilters): Promise<Project[]> {
    return await this.projectRepository.findAll(filters)
  }

  /**
   * Obtiene un proyecto por su ID
   * @param {number} id - ID del proyecto
   * @returns {Promise<Project | null>} Proyecto encontrado o null
   */
  async findById(id: number): Promise<Project | null> {
    return await this.projectRepository.findById(id)
  }
}
