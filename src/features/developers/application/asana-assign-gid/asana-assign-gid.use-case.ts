import type { AsanaTokenRepositoryInterface } from '../../../asana/domain/interfaces/asana-token-repository.interface.js'
import type { ReadDeveloperPort, UpdateDeveloperPort } from '../../domain/ports/developer.ports.js'
import axios from 'axios'

/**
 * Caso de uso para asignar GID de Asana manualmente a un desarrollador
 * Maneja la lógica de negocio para asignar un GID específico a un desarrollador
 */
export class AsanaAssignGidUseCase {
  /**
   * Constructor del caso de uso
   * @param {AsanaTokenRepositoryInterface} asanaTokenRepository - Repositorio de tokens de Asana
   * @param {ReadDeveloperPort & UpdateDeveloperPort} developerRepository - Repositorio de desarrolladores
   */
  constructor(
    private readonly asanaTokenRepository: AsanaTokenRepositoryInterface,
    private readonly developerRepository: ReadDeveloperPort & UpdateDeveloperPort
  ) {}

  /**
   * Verifica si un token de Asana está expirado.
   * @param expiresAt Fecha de expiración del token
   * @returns true si el token está expirado, false en caso contrario
   * @private
   */
  private isTokenExpired(expiresAt: string): boolean {
    const expirationDate = new Date(expiresAt)
    const currentDate = new Date()
    return currentDate >= expirationDate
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
    // Obtener el token de Asana del usuario
    const asanaToken = await this.asanaTokenRepository.findByUserId(userId)
    if (!asanaToken) {
      throw new Error('No se encontró un token de Asana para este usuario')
    }

    // Verificar si el token está expirado
    if (this.isTokenExpired(asanaToken.expiresAt)) {
      throw new Error('El token de Asana ha expirado. Por favor, refresque su sesión de Asana')
    }

    // Obtener el desarrollador
    const developer = await this.developerRepository.findById(developerId)
    if (!developer) {
      throw new Error('Desarrollador no encontrado')
    }

    // Verificar que el GID existe en Asana
    await this.verifyGidExists(asanaToken.accessToken, asanaGid)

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
