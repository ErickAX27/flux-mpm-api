import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'

/**
 * Caso de uso para la actualización de proyectos
 * Maneja la lógica de negocio para actualizar proyectos existentes
 */
export class UpdateProjectUseCase {
  /**
   * Constructor del caso de uso
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos para realizar operaciones de base de datos
   */
  constructor(private readonly projectRepository: ProjectRepositoryPort) {}

  /**
   * Actualiza un proyecto existente
   * @param {number} id - ID del proyecto a actualizar
   * @param {Partial<Project>} project - Datos actualizados del proyecto
   * @returns {Promise<Project>} Proyecto actualizado
   * @throws {Error} Si el proyecto no existe o está eliminado
   * @throws {Error} Si ya existe otro proyecto con el mismo nombre
   */
  async execute(id: number, project: Partial<Project>): Promise<Project> {
    return await this.projectRepository.update(id, project)
  }
}
