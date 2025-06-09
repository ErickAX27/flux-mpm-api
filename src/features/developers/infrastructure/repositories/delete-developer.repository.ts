import { DeleteDeveloperPort } from '../../domain/ports/developer.ports.js'
import DeveloperModel from '#models/developer'
import { DateTime } from 'luxon'

/**
 * Implementación del repositorio para la eliminación de desarrolladores
 */
export class DeveloperRepository implements DeleteDeveloperPort {
  /**
   * Elimina un desarrollador (soft delete)
   * @param id - ID del desarrollador a eliminar
   * @returns Promise<void>
   */
  async delete(id: number): Promise<void> {
    const developer = await DeveloperModel.query().where('id', id).whereNull('delete_at').first()
    if (!developer) {
      throw new Error('Desarrollador no encontrado o ya eliminado')
    }
    developer.deleteAt = DateTime.now()
    await developer.save()
  }
}
