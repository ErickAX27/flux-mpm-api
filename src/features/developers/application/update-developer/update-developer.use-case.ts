import { UpdateDeveloperPort, ReadDeveloperPort } from '../../domain/ports/developer.ports.js'
import { Developer } from '../../domain/interfaces/developer.interface.js'

/**
 * Caso de uso para la actualización de desarrolladores
 * Maneja la lógica de negocio para actualizar un desarrollador existente
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class UpdateDeveloperUseCase
 */
export class UpdateDeveloperUseCase {
  /**
   * Constructor del caso de uso de actualización de desarrolladores
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param developerRepository - Repositorio que maneja las operaciones de persistencia de desarrolladores
   * @param readDeveloperRepository - Repositorio para verificar el estado del desarrollador
   */
  constructor(
    private readonly developerRepository: UpdateDeveloperPort,
    private readonly readDeveloperRepository: ReadDeveloperPort
  ) {}

  /**
   * Ejecuta el caso de uso para actualizar un desarrollador
   * No permite actualizar desarrolladores que han sido eliminados
   * Si se cambia el email de Asana, elimina el GID asociado
   * @param id - Identificador del desarrollador a actualizar
   * @param developer - Datos actualizados del desarrollador
   * @returns Promise<Developer> - Desarrollador actualizado
   * @throws Error si el desarrollador no existe o ha sido eliminado
   */
  async execute(id: number, developer: Developer): Promise<Developer> {
    const existingDeveloper = await this.readDeveloperRepository.findById(id)

    if (!existingDeveloper) {
      throw new Error('El desarrollador no existe')
    }

    if (existingDeveloper.deleteAt) {
      throw new Error('No se puede actualizar un desarrollador eliminado')
    }

    // Si se está cambiando el email de Asana, eliminar el GID asociado
    if (developer.asanaId && existingDeveloper.asanaId !== developer.asanaId) {
      // Primero actualizar sin el GID
      const developerWithoutGid = { ...developer, asanaAccountGid: null }
      return await this.developerRepository.update(id, developerWithoutGid)
    }

    return await this.developerRepository.update(id, developer)
  }
}
