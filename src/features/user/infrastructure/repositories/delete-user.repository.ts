/**
 * Repositorio para eliminar usuario (soft delete)
 *
 * @module DeleteUserRepository
 */
import User from '#models/user'

/**
 * Clase que implementa la lógica de eliminación (soft delete) de usuarios.
 */
export class DeleteUserRepository {
  /**
   * Elimina (soft delete) un usuario por su ID.
   * @param {number} id Identificador único del usuario a eliminar.
   * @returns {Promise<User>} El usuario eliminado.
   */
  async delete(id: number): Promise<User> {
    const user = await User.findOrFail(id)
    await user.delete()
    return user
  }
}
