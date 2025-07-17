/**
 * Caso de uso para actualizar los datos de un usuario en el sistema FLUX.
 * Permite actualizar el email y/o la contraseña.
 *
 * @module UpdateUserUseCase
 */
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

/**
 *
 */
export class UpdateUserUseCase {
  /**
   * Actualiza el email y/o la contraseña de un usuario.
   * @param {Object} params Parámetros para la actualización
   * @param {number} params.id ID del usuario a actualizar
   * @param {string} [params.email] Nuevo email (opcional)
   * @param {string} [params.password] Nueva contraseña (opcional)
   * @returns {Promise<User>} El usuario actualizado
   */
  async execute({
    id,
    email,
    password
  }: {
    id: number
    email?: string
    password?: string
  }): Promise<User> {
    const user = await User.findOrFail(id)
    if (email) user.email = email
    if (password) user.password = await hash.make(password)
    await user.save()
    return user
  }
}
