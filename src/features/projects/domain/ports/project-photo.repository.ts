/**
 * Puerto para almacenamiento de fotos de proyecto.
 */
export interface ProjectPhotoRepositoryPort {
  /**
   * Sube la foto de un proyecto y retorna la URL.
   * @param projectId ID del proyecto
   * @param fileBuffer Buffer de la imagen
   * @param fileName Nombre del archivo
   * @param contentType Tipo MIME
   * @returns URL de la imagen subida
   */
  uploadProjectPhoto(
    projectId: number,
    fileBuffer: Buffer,
    fileName: string,
    contentType: string
  ): Promise<string>

  /**
   * Obtiene la URL de la foto de un proyecto.
   * @param projectId ID del proyecto
   * @returns URL de la imagen
   */
  getProjectPhotoUrl(projectId: number): Promise<string | null>
}
