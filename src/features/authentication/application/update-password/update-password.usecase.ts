import { IUpdatePasswordDTO, IUpdatePasswordResponseDTO } from './update-password.dto.js'
import { IUserRepository } from '../../domain/repositories/user.repository.interface.js'

/**
 * Caso de uso para la actualización de contraseña
 * @class UpdatePasswordUseCase
 * @description Maneja la lógica de negocio para el proceso de actualización de contraseña
 */
export class UpdatePasswordUseCase {
  /**
   * Constructor del caso de uso
   * @param {IUserRepository} userRepository - Repositorio para operaciones con usuarios
   */
  constructor(private readonly userRepository: IUserRepository) {}

  /**
   * Ejecuta el caso de uso de actualización de contraseña
   * @param {IUpdatePasswordDTO} data - Datos necesarios para actualizar la contraseña
   * @returns {Promise<IUpdatePasswordResponseDTO>} Resultado de la operación
   * @throws {Error} Si las contraseñas no coinciden o el token es inválido
   */
  async execute(data: IUpdatePasswordDTO): Promise<IUpdatePasswordResponseDTO> {
    if (data.newPassword !== data.confirmPassword) {
      throw new Error('Las contraseñas no coinciden')
    }

    try {
      const user = await this.userRepository.verifyRecoveryToken(data.tokenId)
      if (!user) {
        throw new Error('Token inválido o expirado')
      }

      await this.userRepository.updatePassword(user.email, data.newPassword)

      return {
        message: 'Contraseña actualizada exitosamente'
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('expired')) {
        throw new Error('El enlace de recuperación ha expirado')
      }
      throw new Error('Error al actualizar la contraseña')
    }
  }
}
