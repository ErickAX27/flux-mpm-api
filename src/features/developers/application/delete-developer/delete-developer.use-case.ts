import { DeleteDeveloperPort } from '../../domain/ports/developer.ports.js'

/**
 * Caso de uso para la eliminación de desarrolladores
 * Maneja la lógica de negocio para eliminar un desarrollador
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class DeleteDeveloperUseCase
 */
export class DeleteDeveloperUseCase {
  /**
   * Constructor del caso de uso de eliminación de desarrolladores
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param developerRepository - Repositorio que maneja las operaciones de persistencia de desarrolladores
   */
  constructor(private readonly developerRepository: DeleteDeveloperPort) {}

  /**
   * Ejecuta el caso de uso para eliminar un desarrollador
   * @param id - Identificador del desarrollador a eliminar
   * @returns Promise<void>
   * @throws Error si el desarrollador no existe o ya ha sido eliminado
   */
  async execute(id: number): Promise<void> {
    await this.developerRepository.delete(id)
  }
}
