/**
 * Repositorio concreto para la gestión de usuarios.
 * Implementa métodos CRUD y toggleActive.
 *
 * @module UserRepository
 */
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

/**
 * Clase que implementa la lógica de gestión de usuarios.
 */
export class UserRepository {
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
