/**
 * Caso de uso para registrar un usuario a partir de una invitación.
 * Crea un usuario con los datos proporcionados y asocia la persona correspondiente.
 *
 * @module RegisterUserUseCase
 */
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'

/**
 *
 */
export class RegisterUserUseCase {
  /**
   * Registra un nuevo usuario en el sistema FLUX.
   * @param {Object} params Parámetros para el registro de usuario
   * @param {string} params.email Correo electrónico del usuario
   * @param {string} params.password Contraseña del usuario
   * @param {string} [params.photo] URL de la foto del usuario (opcional)
   * @param {number} params.personId ID de la persona asociada al usuario
   * @returns {Promise<{ message: string }>} Un objeto con un mensaje de éxito si el usuario fue registrado correctamente
   */
  async execute({
    email,
    password,
    photo,
    personId
  }: {
    email: string
    password: string
    photo?: string
    personId: number
  }): Promise<{ message: string }> {
    await User.create({
      email,
      password: await hash.make(password),
      photo: photo || null,
      roleId: 2,
      personId,
      active: 1
    })
    return { message: 'Usuario registrado exitosamente' }
  }
}
