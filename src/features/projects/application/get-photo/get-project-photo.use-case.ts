/**
 * Caso de uso para obtener la URL de la foto de un proyecto.
 * Este caso de uso permite recuperar la URL de la imagen asociada a un proyecto específico.
 * @module GetProjectPhotoUseCase
 */
import { ProjectPhotoRepositoryPort } from '../../domain/ports/project-photo.repository.js'

/**
 * @class GetProjectPhotoUseCase
 */
export class GetProjectPhotoUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de fotos de proyecto.
   * @param projectPhotoRepository Repositorio para acceder a las fotos de los proyectos.
   */
  constructor(private readonly projectPhotoRepository: ProjectPhotoRepositoryPort) {}

  /**
   * Obtiene la URL de la foto de un proyecto.
   * @param projectId ID del proyecto
   * @returns URL de la imagen o null si no existe
   */
  async execute(projectId: number): Promise<string | null> {
    return this.projectPhotoRepository.getProjectPhotoUrl(projectId)
  }
}
