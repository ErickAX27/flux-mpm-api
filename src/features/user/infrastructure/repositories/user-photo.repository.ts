import { UserPhotoRepositoryPort } from '../../domain/repositories/user-photo.repository.js'
import { S3StorageService } from '../../../../shared/infrastructure/services/s3-storage.service.js'
import User from '../../../../../app/models/user.js'

/**
 * Implementación de UserPhotoRepositoryPort usando S3StorageService.
 */
export class UserPhotoRepository implements UserPhotoRepositoryPort {
  private s3Service = new S3StorageService()

  /**
   * Sube la foto de un usuario y actualiza el campo photo en la base de datos.
   * @param userId ID del usuario
   * @param fileBuffer Buffer de la imagen
   * @param fileName Nombre del archivo
   * @param contentType Tipo MIME
   * @returns URL de la imagen subida
   */
  async uploadUserPhoto(
    userId: number,
    fileBuffer: Buffer,
    fileName: string,
    contentType: string
  ): Promise<string> {
    const user = await User.findOrFail(userId)
    const url = await this.s3Service.uploadImage(
      fileBuffer,
      `users/${userId}/${fileName}`,
      contentType
    )
    user.photo = url
    await user.save()
    return url
  }

  /**
   * Obtiene la URL de la foto de un usuario.
   * @param userId ID del usuario
   * @returns URL de la imagen o null si no existe
   */
  async getUserPhotoUrl(userId: number): Promise<string | null> {
    const user = await User.find(userId)
    return user?.photo || null
  }
}
