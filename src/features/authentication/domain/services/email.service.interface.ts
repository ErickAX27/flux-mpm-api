import { IEmail } from '../interfaces/email.interface.js'

export interface IEmailService {
  sendEmail(emailData: IEmail): Promise<void>
}
