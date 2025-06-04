import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'

/**
 * Caso de uso para la creación de proyectos
 * Maneja la lógica de negocio para crear nuevos proyectos
 */
export class CreateProjectUseCase {
  /**
   * Constructor del caso de uso
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos para realizar operaciones de base de datos
   */
  constructor(private readonly projectRepository: ProjectRepositoryPort) {}

  /**
   * Crea un nuevo proyecto
   * @param {Project} project - Datos del proyecto a crear
   * @returns {Promise<Project>} Proyecto creado
   * @throws {Error} Si ya existe un proyecto con el mismo nombre
   */
  async execute(project: Project): Promise<Project> {
    return await this.projectRepository.create(project)
  }
}
