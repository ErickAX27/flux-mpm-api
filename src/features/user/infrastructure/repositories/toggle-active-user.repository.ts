/**
 * Repositorio para habilitar/deshabilitar usuario.
 *
 * @module ToggleActiveUserRepository
 */
import User from '#models/user'

/**
 * Clase que implementa la lógica de activación/desactivación de usuarios.
 */
export class ToggleActiveUserRepository {
  /**
   * Cambia el estado activo del usuario.
   * @param {number} id Identificador único del usuario.
   * @param {0 | 1} active Nuevo estado (0 = inactivo, 1 = activo).
   * @returns {Promise<User>} El usuario actualizado.
   */
  async toggleActive(id: number, active: 0 | 1): Promise<User> {
    const user = await User.findOrFail(id)
    user.active = active
    await user.save()
    return user
  }
}
