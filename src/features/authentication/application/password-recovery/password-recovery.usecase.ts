import { IEmail } from '../../domain/interfaces/email.interface.js'
import { IPasswordRecoveryDTO, IPasswordRecoveryResponseDTO } from './password-recovery.dto.js'
import { IUserRepository } from '../../domain/repositories/user.repository.interface.js'
import { IEmailService } from '../../domain/services/email.service.interface.js'

/**
 * Caso de uso para la recuperación de contraseña
 * @class PasswordRecoveryUseCase
 * @description Maneja la lógica de negocio para el proceso de recuperación de contraseña
 */
export class PasswordRecoveryUseCase {
  /**
   * Constructor del caso de uso
   * @param {IUserRepository} userRepository - Repositorio para operaciones con usuarios
   * @param {IEmailService} emailService - Servicio para envío de correos electrónicos
   */
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly emailService: IEmailService
  ) {}

  /**
   * Ejecuta el caso de uso de recuperación de contraseña
   * @param {IPasswordRecoveryDTO} data - Datos necesarios para la recuperación de contraseña
   * @returns {Promise<IPasswordRecoveryResponseDTO>} Resultado de la operación
   * @throws {Error} Si el usuario no existe
   */
  async execute(data: IPasswordRecoveryDTO): Promise<IPasswordRecoveryResponseDTO> {
    const user = await this.userRepository.findByEmail(data.email)

    if (!user) {
      throw new Error('Usuario no encontrado')
    }

    // Generar token y URL de recuperación
    const { recoveryUrl } = await this.userRepository.generateRecoveryToken(user.email)

    const emailData: IEmail = {
      email: data.email,
      subject: 'Recuperación de Contraseña',
      content: `
        <h1>Recuperación de Contraseña</h1>
        <p>Haz clic en el siguiente enlace para restablecer tu contraseña:</p>
        <a href="${recoveryUrl}">Restablecer Contraseña</a>
        <p>Este enlace expirará en 5 minutos.</p>
      `
    }

    await this.emailService.sendEmail(emailData)

    return {
      message: 'Se ha enviado un correo con las instrucciones para recuperar tu contraseña'
    }
  }
}
