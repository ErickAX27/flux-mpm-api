/**
 * Interfaz para el servicio de autenticación OAuth 2.0 de Asana.
 * Define los métodos necesarios para manejar el flujo de autenticación y almacenamiento de tokens.
 */
export interface AsanaAuthServiceInterface {
  /**
   * Genera la URL de autorización de Asana para iniciar el flujo OAuth 2.0.
   * @param userId ID del usuario autenticado
   * @returns URL de autorización de Asana
   */
  getAuthorizationUrl(userId: number): string

  /**
   * Intercambia el código de autorización por tokens de acceso y refresco, y los almacena.
   * @param code Código de autorización recibido de Asana
   * @param userId ID del usuario autenticado
   * @returns Promesa que resuelve cuando el token ha sido guardado
   */
  handleCallback(code: string, userId: number): Promise<void>
}
