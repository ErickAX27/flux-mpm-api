/**
 * Caso de uso para eliminar (soft delete) un usuario en el sistema FLUX.
 *
 * @module DeleteUserUseCase
 */
import User from '#models/user'

/**
 *
 */
export class DeleteUserUseCase {
  /**
   * Elimina (soft delete) un usuario por su ID.
   * @param id ID del usuario a eliminar
   * @returns El usuario eliminado
   */
  async execute(id: number): Promise<User> {
    const user = await User.findOrFail(id)
    await user.delete()
    return user
  }
}
