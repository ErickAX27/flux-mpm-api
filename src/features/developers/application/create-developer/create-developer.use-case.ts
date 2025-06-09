import { CreateDeveloperPort } from '../../domain/ports/developer.ports.js'
import { Developer } from '../../domain/interfaces/developer.interface.js'

/**
 * Caso de uso para la creación de desarrolladores
 * Maneja la lógica de negocio para crear un nuevo desarrollador
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class CreateDeveloperUseCase
 */
export class CreateDeveloperUseCase {
  /**
   * Constructor del caso de uso de creación de desarrolladores
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param developerRepository - Repositorio que maneja las operaciones de persistencia de desarrolladores
   */
  constructor(private readonly developerRepository: CreateDeveloperPort) {}

  /**
   * Ejecuta el caso de uso para crear un desarrollador
   * @param developer - Datos del desarrollador a crear
   * @returns Promise<Developer> - Desarrollador creado
   */
  async execute(developer: Developer): Promise<Developer> {
    return await this.developerRepository.create(developer)
  }
}
