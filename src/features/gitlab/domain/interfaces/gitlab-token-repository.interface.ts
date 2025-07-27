/**
 * Interfaz para el repositorio de tokens de GitLab.
 * Define los métodos necesarios para manejar el almacenamiento seguro de tokens.
 */

export type GitlabTokenData = {
  id: number
  userId: number
  accessToken: string
  refreshToken: string
  expiresAt: string
  createdAt: string
  updatedAt: string
}

/**
 * Métodos para manejar tokens de GitLab
 */
export interface GitlabTokenRepositoryInterface {
  /**
   * Busca el token por el ID de usuario
   * @param userId ID del usuario
   * @returns Token encontrado o null
   */
  findByUserId(userId: number): Promise<GitlabTokenData | null>

  /**
   * Crea un nuevo token
   * @param token Datos del token
   * @returns Token creado
   */
  create(token: Omit<GitlabTokenData, 'id' | 'createdAt' | 'updatedAt'>): Promise<GitlabTokenData>

  /**
   * Crea o actualiza el token para un usuario
   * @param userId ID del usuario
   * @param accessToken Token de acceso
   * @param refreshToken Token de refresco
   * @param expiresAt Fecha de expiración
   * @returns Token actualizado o creado
   */
  createOrUpdateForUser(
    userId: number,
    accessToken: string,
    refreshToken: string,
    expiresAt: string
  ): Promise<GitlabTokenData>

  /**
   * Actualiza el token de acceso
   * @param userId ID del usuario
   * @param accessToken Token de acceso
   * @param expiresAt Fecha de expiración
   * @returns Token actualizado
   */
  updateAccessToken(
    userId: number,
    accessToken: string,
    expiresAt: string
  ): Promise<GitlabTokenData>

  /**
   * Verifica si el token está expirado
   * @param expiresAt Fecha de expiración
   * @returns true si está expirado, false si no
   */
  isTokenExpired(expiresAt: string): boolean
}
