import { IUser } from '../../domain/types/user.interface.js'

export interface IConfirmEmailMailer {
  sendConfirmation(email: string, confirmUrl: string): Promise<void>
}

/**
 *
 */
export class UpdateEmailService {
  /**
   * Servicio para actualizar el correo electrónico de un usuario y enviar el enlace de confirmación.
   * @param mailer Instancia del mailer que envía el correo de confirmación.
   */
  constructor(private mailer: IConfirmEmailMailer) {}

  /**
   * Procesa la solicitud de cambio de correo y envía el enlace de confirmación.
   * @param user Usuario autenticado que solicita el cambio de correo.
   * @param newEmail Nuevo correo electrónico a confirmar.
   * @returns Un objeto con el mensaje de confirmación enviado.
   */
  async handle(user: IUser, newEmail: string): Promise<{ message: string }> {
    // Procesar el token para eliminar el prefijo 'Bearer ', si existe y no es undefined
    let rawToken = ''
    if (typeof user.token === 'string' && user.token.startsWith('Bearer ')) {
      rawToken = user.token.replace('Bearer ', '')
    } else if (typeof user.token === 'string') {
      rawToken = user.token
    }

    // Generar la URL firmada para confirmación de email
    const confirmUrl = this.generateEmailConfirmationUrl(String(user.id), newEmail, rawToken)

    // Enviar correo usando la interfaz
    await this.mailer.sendConfirmation(newEmail, confirmUrl)
    return { message: 'Correo de confirmación enviado' }
  }

  /**
   * Genera la URL firmada para la confirmación de email.
   * @param userId ID del usuario que solicita el cambio de correo.
   * @param email Nuevo correo electrónico a confirmar.
   * @param token Token OAT para validar la solicitud.
   * @returns La URL firmada para la confirmación de email.
   */
  generateEmailConfirmationUrl(userId: string, email: string, token: string): string {
    const baseUrl = process.env.APP_URL || ''
    const path = '/api/v1/new-email'
    const params = new URLSearchParams({
      userId,
      email,
      token
    })
    return `${baseUrl}${path}?${params.toString()}`
  }
}
