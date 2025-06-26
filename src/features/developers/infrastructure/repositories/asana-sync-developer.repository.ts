import { Developer } from '../../domain/interfaces/developer.interface.js'
import { ReadDeveloperPort, UpdateDeveloperPort } from '../../domain/ports/developer.ports.js'
import DeveloperModel from '#models/developer'

/**
 * Repositorio para operaciones de sincronización de desarrolladores con Asana
 * Implementa el patrón de diseño Repository para manejar la persistencia de desarrolladores
 */
export class AsanaSyncDeveloperRepository implements ReadDeveloperPort, UpdateDeveloperPort {
  /**
   * Obtiene todos los desarrolladores activos
   * @returns {Promise<Developer[]>} Lista de desarrolladores activos
   */
  async findAll(): Promise<Developer[]> {
    return await DeveloperModel.query().whereNull('deleted_at')
  }

  /**
   * Obtiene un desarrollador activo por su ID
   * @param {number} id - ID del desarrollador a buscar
   * @returns {Promise<Developer | null>} Desarrollador encontrado o null si no existe o está eliminado
   */
  async findById(id: number): Promise<Developer | null> {
    return await DeveloperModel.query().where('id', id).whereNull('deleted_at').first()
  }

  /**
   * Actualiza un desarrollador existente
   * @param {number} id - ID del desarrollador a actualizar
   * @param {Partial<Developer>} developer - Datos actualizados del desarrollador
   * @returns {Promise<Developer>} Desarrollador actualizado
   * @throws {Error} Si el desarrollador no existe o está eliminado
   */
  async update(id: number, developer: Partial<Developer>): Promise<Developer> {
    const existingDeveloper = await DeveloperModel.query()
      .where('id', id)
      .whereNull('deleted_at')
      .firstOrFail()

    return await existingDeveloper.merge(developer).save()
  }

  /**
   * Actualiza el GID de Asana de un desarrollador específico
   * @param {number} id - ID del desarrollador a actualizar
   * @param {string} asanaAccountGid - GID de la cuenta de Asana
   * @returns {Promise<Developer>} Desarrollador actualizado
   */
  async updateAsanaGid(id: number, asanaAccountGid: string): Promise<Developer> {
    return await this.update(id, { asanaAccountGid })
  }

  /**
   * Elimina el GID de Asana de un desarrollador (cuando se cambia el email)
   * @param {number} id - ID del desarrollador
   * @returns {Promise<Developer>} Desarrollador actualizado
   */
  async clearAsanaGid(id: number): Promise<Developer> {
    return await this.update(id, { asanaAccountGid: null })
  }
}
