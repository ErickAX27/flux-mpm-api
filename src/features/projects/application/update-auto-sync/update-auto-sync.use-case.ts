import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import { Project } from '../../domain/interfaces/project.interface.js'

/**
 * Caso de uso para alternar el estado de autoSync de un proyecto
 */
export class UpdateAutoSyncUseCase {
  private readonly projectRepository: ProjectRepositoryPort

  /**
   * Constructor del caso de uso
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos
   */
  constructor(projectRepository: ProjectRepositoryPort) {
    this.projectRepository = projectRepository
  }

  /**
   * Alterna el valor del campo autoSync
   * @param {number} projectId - ID del proyecto
   * @returns {Promise<Project>} Proyecto actualizado
   */
  async execute(projectId: number): Promise<Project> {
    const project = await this.projectRepository.findById(projectId)
    if (!project) {
      throw new Error('Proyecto no encontrado')
    }
    const newAutoSync = !project.autoSync
    return await this.projectRepository.updateAutoSync(projectId, newAutoSync)
  }
}
