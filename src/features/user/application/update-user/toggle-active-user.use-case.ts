/**
 * Caso de uso para habilitar o deshabilitar un usuario en el sistema FLUX.
 * Cambia el campo active a 0 o 1.
 *
 * @module ToggleActiveUserUseCase
 */
import User from '#models/user'

/**
 *
 */
export class ToggleActiveUserUseCase {
  /**
   * Cambia el estado activo del usuario.
   * @param {Object} params Parámetros para el cambio de estado
   * @param {number} params.id ID del usuario a modificar
   * @param {0|1} params.active Nuevo estado (0 = deshabilitado, 1 = habilitado)
   * @returns {Promise<User>} El usuario actualizado
   */
  async execute({ id, active }: { id: number; active: 0 | 1 }): Promise<User> {
    const user = await User.findOrFail(id)
    user.active = active
    await user.save()
    return user
  }
}
