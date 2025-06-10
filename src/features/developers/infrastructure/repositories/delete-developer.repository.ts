import { DeleteDeveloperPort } from '../../domain/ports/developer.ports.js'
import DeveloperModel from '#models/developer'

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
    const developer = await DeveloperModel.find(id)
    if (!developer) {
      throw new Error('Desarrollador no encontrado')
    }
    await developer.delete()
  }
}
