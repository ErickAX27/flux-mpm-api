import { IEmailService } from '../../domain/services/email.service.interface.js'
import { IEmail } from '../../domain/interfaces/email.interface.js'
import mail from '@adonisjs/mail/services/main'

/**
 * Implementación del servicio de email usando AdonisJS
 * @class EmailService
 * @implements {IEmailService}
 */
export class EmailService implements IEmailService {
  /**
   * Envía un correo electrónico
   * @param {IEmail} emailData - Datos del correo a enviar
   * @returns {Promise<void>}
   * @throws {Error} Si hay un error al enviar el correo
   */
  async sendEmail(emailData: IEmail): Promise<void> {
    try {
      await mail.send((message) => {
        message
          .from('soporte.flux.dev@gmail.com')
          .to(emailData.email)
          .subject(emailData.subject)
          .html(emailData.content)
      })
    } catch {
      throw new Error('Error al enviar el correo electrónico')
    }
  }
}
