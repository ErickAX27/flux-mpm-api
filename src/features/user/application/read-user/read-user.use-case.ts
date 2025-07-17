/**
 * Caso de uso para leer usuarios en el sistema FLUX.
 * Permite obtener todos los usuarios o uno por ID.
 *
 * @module ReadUserUseCase
 */
import User from '#models/user'

/**
 *
 */
export class ReadUserUseCase {
  /**
   * Obtiene todos los usuarios registrados.
   * @returns Un arreglo de usuarios
   */
  async findAll(): Promise<User[]> {
    return await User.all()
  }

  /**
   * Obtiene un usuario por su ID.
   * @param id ID del usuario a buscar
   * @returns El usuario encontrado o null si no existe
   */
  async findById(id: number): Promise<User | null> {
    return await User.find(id)
  }
}
