/**
 * Interfaz para el servicio de autenticación OAuth 2.0 de GitLab.
 * Define los métodos necesarios para manejar el flujo de autenticación y almacenamiento de tokens.
 */
export interface GitlabAuthServiceInterface {
  /**
   * Genera la URL de autorización de GitLab para iniciar el flujo OAuth 2.0.
   * @param userId ID del usuario autenticado
   * @returns URL de autorización de GitLab
   */
  getAuthorizationUrl(userId: number): string

  /**
   * Intercambia el código de autorización por tokens de acceso y refresco, y los almacena.
   * @param code Código de autorización recibido de GitLab
   * @param userId ID del usuario autenticado
   * @returns Promesa que resuelve cuando el token ha sido guardado
   */
  handleCallback(code: string, userId: number): Promise<void>
}
