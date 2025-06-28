import type { AsanaTokenServiceInterface } from '../../../asana/domain/interfaces/asana-token-service.interface.js'
import type { ReadDeveloperPort, UpdateDeveloperPort } from '../../domain/ports/developer.ports.js'
import axios from 'axios'

/**
 * Caso de uso para asignar GID de Asana manualmente a un desarrollador
 * Maneja la lógica de negocio para asignar un GID específico a un desarrollador
 */
export class AsanaAssignGidUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface

  /**
   * Constructor del caso de uso
   * @param {AsanaTokenServiceInterface} asanaTokenService - Servicio de tokens de Asana
   * @param {ReadDeveloperPort & UpdateDeveloperPort} developerRepository - Repositorio de desarrolladores
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    private readonly developerRepository: ReadDeveloperPort & UpdateDeveloperPort
  ) {
    this.asanaTokenService = asanaTokenService
  }

  /**
   * Asigna un GID de Asana a un desarrollador
   * @param {number} developerId - ID del desarrollador
   * @param {string} asanaGid - GID de Asana a asignar
   * @param {number} userId - ID del usuario autenticado (para obtener el token de Asana)
   * @returns {Promise<string>} GID asignado
   * @throws {Error} Si el token de Asana está expirado o no existe
   * @throws {Error} Si el desarrollador no existe
   * @throws {Error} Si el GID no es válido en Asana
   */
  async execute(developerId: number, asanaGid: string, userId: number): Promise<string> {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Obtener el desarrollador
    const developer = await this.developerRepository.findById(developerId)
    if (!developer) {
      throw new Error('Desarrollador no encontrado')
    }

    // Verificar que el GID existe en Asana
    await this.verifyGidExists(accessToken, asanaGid)

    // Verificar que el GID no esté ya asignado a otro desarrollador
    await this.verifyGidNotAssigned(asanaGid, developerId)

    // Asignar el GID al desarrollador
    await this.developerRepository.update(developerId, {
      asanaAccountGid: asanaGid
    })

    return asanaGid
  }

  /**
   * Verifica que el GID existe en Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} asanaGid - GID a verificar
   * @private
   */
  private async verifyGidExists(accessToken: string, asanaGid: string): Promise<void> {
    try {
      await axios.get(`https://app.asana.com/api/1.0/users/${asanaGid}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new Error(`El GID ${asanaGid} no existe en Asana`)
      }
      throw new Error('Error al verificar el GID en Asana')
    }
  }

  /**
   * Verifica que el GID no esté ya asignado a otro desarrollador
   * @param {string} asanaGid - GID a verificar
   * @param {number} currentDeveloperId - ID del desarrollador actual (para excluirlo de la verificación)
   * @private
   */
  private async verifyGidNotAssigned(asanaGid: string, currentDeveloperId: number): Promise<void> {
    const developers = await this.developerRepository.findAll()
    const developerWithGid = developers.find(
      (dev) => dev.asanaAccountGid === asanaGid && dev.id !== currentDeveloperId
    )

    if (developerWithGid) {
      throw new Error(`El GID ${asanaGid} ya está asignado a otro desarrollador`)
    }
  }
}
