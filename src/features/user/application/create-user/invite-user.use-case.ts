/**
 * Caso de uso para invitar a un nuevo usuario al sistema FLUX.
 * Valida que el correo no esté registrado, genera un token de invitación y envía un correo con el enlace de registro.
 *
 * @module InviteUserUseCase
 */
import User from '#models/user'
import { IEmailService } from '../../../authentication/domain/services/email.service.interface.js'
import { IEmail } from '../../../authentication/domain/interfaces/email.interface.js'
import { IUserRepository } from '../../domain/repositories/user.repository.js'

/**
 *
 */
export class InviteUserUseCase {
  /**
   * Inicializa el caso de uso con el repositorio de usuario y el servicio de email.
   * @param userRepository Repositorio de usuarios para generar el token de invitación
   * @param emailService Servicio para enviar correos electrónicos
   */
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly emailService: IEmailService
  ) {}

  /**
   * Ejecuta el flujo de invitación: valida que el correo no exista, genera el token y envía el email.
   * @param inviter Instancia de User autenticado que realiza la invitación
   * @param email Correo electrónico del usuario a invitar
   * @returns Un objeto con un mensaje de éxito si la invitación fue enviada
   * @throws Error si el correo ya está registrado
   */
  async execute(
    inviter: import('#models/user').default,
    email: string
  ): Promise<{ message: string }> {
    // Validar si el email ya está registrado
    const existingUser = await User.findBy('email', email)
    if (existingUser) {
      throw new Error('El correo ya está registrado en el sistema')
    }

    // Generar token y URL de invitación
    const { invitationUrl } = await this.userRepository.generateInvitationToken(inviter, email)

    const emailData: IEmail = {
      email,
      subject: 'Invitación a FLUX - SupernovaApps',
      content: `
        <h1>Bienvenido a SupernovaApps</h1>
        <p>Has sido invitado a obtener acceso al programa de <b>FLUX</b>.</p>
        <p>Haz clic en el siguiente enlace para completar tu información de registro y crear tu cuenta:</p>
        <a href="${invitationUrl}">Completar registro</a>
        <p>Este enlace expirará en 24 horas.</p>
      `
    }

    await this.emailService.sendEmail(emailData)

    return {
      message: 'Se ha enviado una invitación al correo proporcionado'
    }
  }
}
