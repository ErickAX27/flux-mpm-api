/**
 * Caso de uso para subir la foto de un usuario.
 * Este caso de uso permite subir una imagen para un usuario y obtener su URL.
 * @module UploadUserPhotoUseCase
 */
import { UserPhotoRepositoryPort } from '../../domain/repositories/user-photo.repository.js'

/**
 * @class UploadUserPhotoUseCase
 */
export class UploadUserPhotoUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de fotos de usuario.
   * @param userPhotoRepository Repositorio para acceder y almacenar fotos de usuarios.
   */
  constructor(private readonly userPhotoRepository: UserPhotoRepositoryPort) {}

  /**
   * Sube la foto de un usuario y retorna la URL.
   * @param userId ID del usuario
   * @param fileBuffer Buffer de la imagen
   * @param fileName Nombre del archivo
   * @param contentType Tipo MIME
   * @returns URL de la imagen subida
   */
  async execute(
    userId: number,
    fileBuffer: Buffer,
    fileName: string,
    contentType: string
  ): Promise<string> {
    return this.userPhotoRepository.uploadUserPhoto(userId, fileBuffer, fileName, contentType)
  }
}
