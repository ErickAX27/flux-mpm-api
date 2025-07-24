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
        <h1 style="font-family: Arial, sans-serif; color: #333; margin-bottom: 20px;">Bienvenido a SupernovaApps</h1>
        <p style="font-family: Arial, sans-serif; color: #555; font-size: 16px; line-height: 1.5;">
          Haz clic en el siguiente botón para completar tu información de registro y crear tu cuenta:
        </p>
        
        <table width="100%" cellspacing="0" cellpadding="0" style="margin: 25px 0;">
          <tr>
            <td align="left">
              <table cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center" bgcolor="#4A6CF7" style="border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <a href="${invitationUrl}" 
                       target="_blank" 
                       style="padding: 14px 28px; 
                              font-family: Arial, sans-serif; 
                              font-size: 16px; 
                              color: #ffffff; 
                              text-decoration: none; 
                              font-weight: bold; 
                              display: inline-block;
                              letter-spacing: 0.5px;">
                      Completar registro
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        
        <p style="font-family: Arial, sans-serif; color: #777; font-size: 14px; line-height: 1.5;">
          Este enlace expirará en 24 horas.<br>
          Si no solicitaste esta invitación, por favor ignora este mensaje.
        </p>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="font-family: Arial, sans-serif; color: #999; font-size: 12px;">
            Equipo de SupernovaApps
          </p>
        </div>
      `
    }

    await this.emailService.sendEmail(emailData)

    return {
      message: 'Se ha enviado una invitación al correo proporcionado'
    }
  }
}
