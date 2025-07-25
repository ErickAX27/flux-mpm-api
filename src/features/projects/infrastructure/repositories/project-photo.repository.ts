import { ProjectPhotoRepositoryPort } from '../../domain/ports/project-photo.repository.js'
import { S3StorageService } from '../../../../shared/infrastructure/services/s3-storage.service.js'
import Project from '../../../../../app/models/project.js'

/**
 * Implementación de ProjectPhotoRepositoryPort usando S3StorageService.
 */
export class ProjectPhotoRepository implements ProjectPhotoRepositoryPort {
  private s3Service = new S3StorageService()

  /**
   * Sube la foto de un proyecto y actualiza el campo photo en la base de datos.
   * @param projectId ID del proyecto
   * @param fileBuffer Buffer de la imagen
   * @param fileName Nombre del archivo
   * @param contentType Tipo MIME
   * @returns URL de la imagen subida
   */
  async uploadProjectPhoto(
    projectId: number,
    fileBuffer: Buffer,
    fileName: string,
    contentType: string
  ): Promise<string> {
    const project = await Project.findOrFail(projectId)
    const url = await this.s3Service.uploadImage(
      fileBuffer,
      `projects/${projectId}/${fileName}`,
      contentType
    )
    project.photo = url
    await project.save()
    return url
  }

  /**
   * Obtiene la URL de la foto de un proyecto.
   * @param projectId ID del proyecto
   * @returns URL de la imagen o null si no existe
   */
  async getProjectPhotoUrl(projectId: number): Promise<string | null> {
    const project = await Project.find(projectId)
    return project?.photo || null
  }
}
