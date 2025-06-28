import { ReadDeveloperPort } from '../../domain/ports/developer.ports.js'
import { Developer, DeveloperFilters } from '../../domain/interfaces/developer.interface.js'
import DeveloperModel from '#models/developer'

/**
 * Implementación del repositorio para la lectura de desarrolladores
 */
export class DeveloperRepository implements ReadDeveloperPort {
  /**
   * Obtiene todos los desarrolladores que no han sido eliminados
   * @param filters - Filtros opcionales para la búsqueda
   * @returns Promise<Developer[]> - Lista de desarrolladores activos
   */
  async findAll(filters?: DeveloperFilters): Promise<Developer[]> {
    const query = DeveloperModel.query().whereNull('deleted_at')

    if (filters?.workspaceId) {
      query.where('workspaceId', filters.workspaceId)
    }

    return await query
  }

  /**
   * Obtiene un desarrollador por su ID que no ha sido eliminado
   * @param id - ID del desarrollador a buscar
   * @returns Promise<Developer | null> - Desarrollador encontrado o null
   */
  async findById(id: number): Promise<Developer | null> {
    return await DeveloperModel.find(id)
  }
}
