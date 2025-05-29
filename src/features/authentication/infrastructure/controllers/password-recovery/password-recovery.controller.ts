import { PasswordRecoveryUseCase } from '../../../application/password-recovery/password-recovery.usecase.js'
import {
  IPasswordRecoveryDTO,
  IPasswordRecoveryResponseDTO
} from '../../../application/password-recovery/password-recovery.dto.js'
import { IUserRepository } from '../../../domain/repositories/user.repository.interface.js'
import { IEmailService } from '../../../domain/services/email.service.interface.js'

/**
 * Controlador para la recuperación de contraseña
 * @class PasswordRecoveryController
 * @description Maneja las solicitudes relacionadas con la recuperación de contraseña
 */
export class PasswordRecoveryController {
  private passwordRecoveryUseCase: PasswordRecoveryUseCase

  /**
   * Constructor del controlador
   * @param {IUserRepository} userRepository - Repositorio para operaciones con usuarios
   * @param {IEmailService} emailService - Servicio para envío de correos electrónicos
   */
  constructor(
    readonly userRepository: IUserRepository,
    readonly emailService: IEmailService
  ) {
    this.passwordRecoveryUseCase = new PasswordRecoveryUseCase(userRepository, emailService)
  }

  /**
   * Procesa la solicitud de recuperación de contraseña
   * @param {IPasswordRecoveryDTO} data - Datos de la solicitud de recuperación
   * @returns {Promise<IPasswordRecoveryResponseDTO>} Resultado de la operación
   */
  async requestPasswordRecovery(data: IPasswordRecoveryDTO): Promise<IPasswordRecoveryResponseDTO> {
    return await this.passwordRecoveryUseCase.execute(data)
  }
}
