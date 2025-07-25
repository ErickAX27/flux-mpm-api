import mail from '@adonisjs/mail/services/main'

/**
 * Servicio para enviar correos de confirmación de cambio de email.
 */
export class ConfirmEmailMailer {
  /**
   * Envía el correo de confirmación de cambio de email.
   * @param email Dirección de correo electrónico destino.
   * @param confirmUrl URL firmada para confirmar el cambio de email.
   * @returns Promesa que se resuelve cuando el correo ha sido enviado.
   */
  async sendConfirmation(email: string, confirmUrl: string): Promise<void> {
    await mail.send((message) => {
      message.to(email).from('no-reply@flux.com').subject('Confirma tu nuevo correo').html(`
          <h1 style="font-family: Arial, sans-serif; color: #333;">Confirma tu nuevo correo electrónico</h1>
          <p>Haz clic en el siguiente botón para confirmar y actualizar tu correo:</p>
          <a href="${confirmUrl}" style="display:inline-block; background:#2ecc40; color:#fff; padding:12px 24px; border-radius:4px; text-decoration:none; font-weight:bold;">Confirmar correo</a>
          <p style="margin-top:24px; color:#888; font-size:13px;">Si no solicitaste este cambio, ignora este mensaje.</p>
        `)
    })
  }
}
