import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'

/**
 * Caso de uso para la eliminación de proyectos
 */
export class DeleteProjectUseCase {
  /**
   * Constructor del caso de uso
   * @param projectRepository - Repositorio de proyectos para realizar operaciones de base de datos
   */
  constructor(private readonly projectRepository: ProjectRepositoryPort) {}

  /**
   * Elimina un proyecto (soft delete)
   * @param id - ID del proyecto a eliminar
   * @throws Error si el proyecto no existe
   */
  async execute(id: number): Promise<void> {
    await this.projectRepository.delete(id)
  }
}
