import { UpdateDeveloperPort } from '../../domain/ports/developer.ports.js'
import { Developer } from '../../domain/interfaces/developer.interface.js'
import DeveloperModel from '#models/developer'

/**
 * Implementación del repositorio para la actualización de desarrolladores
 */
export class DeveloperRepository implements UpdateDeveloperPort {
  /**
   * Actualiza un desarrollador existente
   * No permite actualizar el personId
   * @param id - ID del desarrollador a actualizar
   * @param developerData - Datos actualizados del desarrollador
   * @returns Promise<Developer> - Desarrollador actualizado
   */
  async update(id: number, developerData: Partial<Developer>): Promise<Developer> {
    const developer = await DeveloperModel.findOrFail(id)
    developer.merge(developerData)
    await developer.save()
    return developer
  }
}
