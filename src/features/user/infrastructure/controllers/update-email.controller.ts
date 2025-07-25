import { HttpContext } from '@adonisjs/core/http'
import { UpdateEmailService } from '../../application/services/update-email.service.js'
import { ConfirmEmailMailer } from '../mailers/confirm-email.mailer.js'

/**
 * Controlador para procesar la solicitud de actualización de correo electrónico de usuario.
 */
export default class UpdateEmailController {
  /**
   * Maneja la petición HTTP para actualizar el correo electrónico de usuario.
   * @param httpContext Contexto HTTP de la petición entrante.
   * @returns Respuesta HTTP con el resultado de la operación.
   */
  public async handle(httpContext: HttpContext): Promise<{ message: string }> {
    const { request, auth } = httpContext
    const user = await auth.use('api').authenticate()
    if (!user) return { message: 'No autorizado' }
    const newEmail = request.input('email')
    if (!newEmail) return { message: 'Email requerido' }
    const service = new UpdateEmailService(new ConfirmEmailMailer())
    return service.handle(
      {
        id: user.id,
        email: user.email,
        password: user.password,
        roleId: user.roleId,
        personId: user.personId,
        token: request.header('authorization'),
        userGid: user.userGid ?? undefined
      },
      newEmail
    )
  }
}
