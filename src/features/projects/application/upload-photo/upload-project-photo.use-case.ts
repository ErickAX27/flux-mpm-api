/**
 * Caso de uso para subir la foto de un proyecto.
 * Este caso de uso permite subir una imagen para un proyecto y obtener su URL.
 * @module UploadProjectPhotoUseCase
 */
import { ProjectPhotoRepositoryPort } from '../../domain/ports/project-photo.repository.js'

/**
 * @class UploadProjectPhotoUseCase
 */
export class UploadProjectPhotoUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de fotos de proyecto.
   * @param projectPhotoRepository Repositorio para acceder y almacenar fotos de proyectos.
   */
  constructor(private readonly projectPhotoRepository: ProjectPhotoRepositoryPort) {}

  /**
   * Sube la foto de un proyecto y retorna la URL.
   * @param projectId ID del proyecto
   * @param fileBuffer Buffer de la imagen
   * @param fileName Nombre del archivo
   * @param contentType Tipo MIME
   * @returns URL de la imagen subida
   */
  async execute(
    projectId: number,
    fileBuffer: Buffer,
    fileName: string,
    contentType: string
  ): Promise<string> {
    return this.projectPhotoRepository.uploadProjectPhoto(
      projectId,
      fileBuffer,
      fileName,
      contentType
    )
  }
}
