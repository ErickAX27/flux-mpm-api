import { UpdatePasswordUseCase } from '../../../application/update-password/update-password.usecase.js'
import {
  IUpdatePasswordDTO,
  IUpdatePasswordResponseDTO
} from '../../../application/update-password/update-password.dto.js'
import { IUserRepository } from '../../../domain/repositories/user.repository.interface.js'

/**
 * Controlador para la actualización de contraseña
 * @class UpdatePasswordController
 * @description Maneja las solicitudes relacionadas con la actualización de contraseña
 */
export class UpdatePasswordController {
  private updatePasswordUseCase: UpdatePasswordUseCase

  /**
   * Constructor del controlador
   * @param {IUserRepository} userRepository - Repositorio para operaciones con usuarios
   */
  constructor(readonly userRepository: IUserRepository) {
    this.updatePasswordUseCase = new UpdatePasswordUseCase(userRepository)
  }

  /**
   * Procesa la solicitud de actualización de contraseña
   * @param {IUpdatePasswordDTO} data - Datos de la solicitud de actualización
   * @returns {Promise<IUpdatePasswordResponseDTO>} Resultado de la operación
   */
  async updatePassword(data: IUpdatePasswordDTO): Promise<IUpdatePasswordResponseDTO> {
    return await this.updatePasswordUseCase.execute(data)
  }
}
