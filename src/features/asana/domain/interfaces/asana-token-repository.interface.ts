import { DateTime } from 'luxon'

/**
 * Interfaz para el repositorio de tokens de Asana.
 * Define los métodos necesarios para manejar la persistencia de tokens de Asana.
 */
export interface AsanaTokenRepositoryInterface {
  /**
   * Encuentra un token por el ID del usuario
   * @param {number} userId - ID del usuario
   * @returns {Promise<AsanaToken | null>} Token encontrado o null
   */
  findByUserId(userId: number): Promise<AsanaToken | null>

  /**
   * Crea un nuevo token
   * @param {AsanaToken} token - Datos del token a crear
   * @returns {Promise<AsanaToken>} Token creado
   */
  create(token: AsanaToken): Promise<AsanaToken>

  /**
   * Crea o actualiza un token para un usuario específico
   * @param {number} userId - ID del usuario
   * @param {string} accessToken - Token de acceso
   * @param {string} refreshToken - Token de refresco
   * @param {string} expiresAt - Fecha de expiración
   * @returns {Promise<AsanaToken>} Token creado o actualizado
   */
  createOrUpdateForUser(
    userId: number,
    accessToken: string,
    refreshToken: string,
    expiresAt: string
  ): Promise<AsanaToken>

  /**
   * Actualiza el token de acceso de un usuario
   * @param {number} userId - ID del usuario
   * @param {string} accessToken - Nuevo token de acceso
   * @param {string} expiresAt - Fecha de expiración
   * @returns {Promise<AsanaToken>} Token actualizado
   */
  updateAccessToken(userId: number, accessToken: string, expiresAt: string): Promise<AsanaToken>

  /**
   * Verifica si un token ha expirado
   * @param {string} expiresAt - Fecha de expiración del token
   * @returns {boolean} true si el token ha expirado, false en caso contrario
   */
  isTokenExpired(expiresAt: string): boolean
}

/**
 * Interfaz que define la estructura de un token de Asana
 */
export interface AsanaToken {
  id?: number
  userId: number
  accessToken: string
  refreshToken: string
  expiresAt: string
  createdAt?: DateTime
  updatedAt?: DateTime
}
