// import { IUser } from '../types/user.interface';
// import { LoginCredentials } from '../models/User';

/**
 * Interfaz que define los métodos del repositorio de usuarios
 */
import User from '#models/user'

export interface IUserRepository {
  /**
   * Genera un token de invitación y un link firmado para registro.
   * @param inviter Instancia del usuario autenticado que invita.
   * @param email Correo electrónico del usuario a invitar.
   * @returns Token y URL de invitación.
   */
  generateInvitationToken(
    inviter: User,
    email: string
  ): Promise<{ invitationToken: string; invitationUrl: string }>
  // changePassword(password: string): Promise<void>;
  // login(credentials: LoginCredentials): Promise<{ user: IUser; token: string }>;
  // saveAuthState(token: string, user: IUser): Promise<void>;
  // getAuthState(): Promise<{ token: string | null; user: IUser | null }>;
  // clearAuthState(): Promise<void>;
  // clearFullAuthState(): Promise<void>;
  // isBiometricAvailable(): Promise<boolean>;
  // authenticateWithBiometrics(): Promise<boolean>;
  // saveCredentials(userEmail: string, userPassword: string): Promise<void>
}
