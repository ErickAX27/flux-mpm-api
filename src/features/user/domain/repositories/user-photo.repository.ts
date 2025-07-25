/**
 * Puerto para almacenamiento de fotos de usuario.
 */
export interface UserPhotoRepositoryPort {
  /**
   * Sube la foto de un usuario y retorna la URL.
   * @param userId ID del usuario
   * @param fileBuffer Buffer de la imagen
   * @param fileName Nombre del archivo
   * @param contentType Tipo MIME
   * @returns URL de la imagen subida
   */
  uploadUserPhoto(
    userId: number,
    fileBuffer: Buffer,
    fileName: string,
    contentType: string
  ): Promise<string>

  /**
   * Obtiene la URL de la foto de un usuario.
   * @param userId ID del usuario
   * @returns URL de la imagen
   */
  getUserPhotoUrl(userId: number): Promise<string | null>
}
