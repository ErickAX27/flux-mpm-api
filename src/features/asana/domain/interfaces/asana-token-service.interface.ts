/**
 * Interfaz para el servicio de tokens de Asana
 * Define los métodos necesarios para manejar tokens de acceso de Asana
 */
export interface AsanaTokenServiceInterface {
  /**
   * Obtiene un token válido para un usuario, refrescándolo si es necesario
   * @param {number} userId - ID del usuario
   * @returns {Promise<string>} Token de acceso válido
   * @throws {Error} Si no se encuentra un token o no se puede refrescar
   */
  getValidToken(userId: number): Promise<string>
}
