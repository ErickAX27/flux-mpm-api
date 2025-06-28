import { ReadDeveloperPort } from '../../domain/ports/developer.ports.js'
import { Developer, DeveloperFilters } from '../../domain/interfaces/developer.interface.js'

/**
 * Caso de uso para la lectura de desarrolladores
 * Maneja la lógica de negocio para obtener uno o todos los desarrolladores
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class ReadDeveloperUseCase
 */
export class ReadDeveloperUseCase {
  /**
   * Constructor del caso de uso de lectura de desarrolladores
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param developerRepository - Repositorio que maneja las operaciones de persistencia de desarrolladores
   */
  constructor(private readonly developerRepository: ReadDeveloperPort) {}

  /**
   * Ejecuta el caso de uso para obtener todos los desarrolladores activos
   * @param filters - Filtros opcionales para la búsqueda
   * @returns Promise<Developer[]> - Lista de desarrolladores no eliminados
   */
  async findAll(filters?: DeveloperFilters): Promise<Developer[]> {
    const developers = await this.developerRepository.findAll(filters)
    return developers.filter((developer) => !developer.deleteAt)
  }

  /**
   * Ejecuta el caso de uso para obtener un desarrollador por su ID
   * Solo retorna desarrolladores que no han sido eliminados
   * @param id - Identificador del desarrollador a buscar
   * @returns Promise<Developer | null> - Desarrollador encontrado o null si no existe o está eliminado
   */
  async findById(id: number): Promise<Developer | null> {
    const developer = await this.developerRepository.findById(id)
    if (!developer || developer.deleteAt) {
      return null
    }
    return developer
  }
}
