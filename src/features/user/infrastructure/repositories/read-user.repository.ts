/**
 * Repositorio para lectura de usuarios.
 *
 * @module ReadUserRepository
 */
import User from '#models/user'

/**
 * Clase que implementa la lógica de lectura de usuarios.
 */
export class ReadUserRepository {
  /**
   * Obtiene todos los usuarios registrados.
   * @returns {Promise<User[]>} Lista de usuarios.
   */
  async findAll(): Promise<User[]> {
    return await User.all()
  }

  /**
   * Obtiene un usuario por su ID.
   * @param {number} id Identificador único del usuario.
   * @returns {Promise<User | null>} El usuario encontrado o null si no existe.
   */
  async findById(id: number): Promise<User | null> {
    return await User.find(id)
  }
}
