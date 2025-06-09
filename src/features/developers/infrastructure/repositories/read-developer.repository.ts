import { ReadDeveloperPort } from '../../domain/ports/developer.ports.js'
import { Developer } from '../../domain/interfaces/developer.interface.js'
import DeveloperModel from '#models/developer'

/**
 * Implementación del repositorio para la lectura de desarrolladores
 */
export class DeveloperRepository implements ReadDeveloperPort {
  /**
   * Obtiene todos los desarrolladores que no han sido eliminados
   * @returns Promise<Developer[]> - Lista de desarrolladores activos
   */
  async findAll(): Promise<Developer[]> {
    return await DeveloperModel.query().whereNull('delete_at')
  }

  /**
   * Obtiene un desarrollador por su ID que no ha sido eliminado
   * @param id - ID del desarrollador a buscar
   * @returns Promise<Developer | null> - Desarrollador encontrado o null
   */
  async findById(id: number): Promise<Developer | null> {
    return await DeveloperModel.query().where('id', id).whereNull('delete_at').first()
  }
}
