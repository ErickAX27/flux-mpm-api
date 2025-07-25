/**
 * Caso de uso para obtener la URL de la foto de un usuario.
 * Este caso de uso permite recuperar la URL de la imagen asociada a un usuario específico.
 * @module GetUserPhotoUseCase
 */
import { UserPhotoRepositoryPort } from '../../domain/repositories/user-photo.repository.js'

/**
 * @class GetUserPhotoUseCase
 */
export class GetUserPhotoUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de fotos de usuario.
   * @param userPhotoRepository Repositorio para acceder a las fotos de los usuarios.
   */
  constructor(private readonly userPhotoRepository: UserPhotoRepositoryPort) {}

  /**
   * Obtiene la URL de la foto de un usuario.
   * @param userId ID del usuario
   * @returns URL de la imagen o null si no existe
   */
  async execute(userId: number): Promise<string | null> {
    return this.userPhotoRepository.getUserPhotoUrl(userId)
  }
}
