/**
 * Repositorio para actualización de usuario.
 *
 * @module UpdateUserRepository
 */
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

/**
 * Clase que implementa la lógica de actualización de usuarios.
 */
export class UpdateUserRepository {
  /**
   * Actualiza el email y/o la contraseña de un usuario.
   * @param {number} id Identificador único del usuario.
   * @param {Object} root0 Objeto con los datos a actualizar.
   * @param {string} [root0.email] Nuevo email del usuario (opcional).
   * @param {string} [root0.password] Nueva contraseña del usuario (opcional).
   * @returns {Promise<User>} El usuario actualizado.
   */
  async update(
    id: number,
    { email, password }: { email?: string; password?: string }
  ): Promise<User> {
    const user = await User.findOrFail(id)
    if (email) user.email = email
    if (password) user.password = await hash.make(password)
    await user.save()
    return user
  }
}
