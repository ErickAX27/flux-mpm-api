import { DeletePersonPort, ReadPersonPort } from '../../domain/ports/person.ports.js'

/**
 * Caso de uso para la eliminación de personas
 */
export class DeletePersonUseCase {
  /**
   * Constructor del caso de uso
   * @param deletePersonRepository - Repositorio para la eliminación de personas
   * @param readPersonRepository - Repositorio para la lectura de personas
   */
  constructor(
    private readonly deletePersonRepository: DeletePersonPort,
    private readonly readPersonRepository: ReadPersonPort
  ) {}

  /**
   * Ejecuta el caso de uso para eliminar una persona
   * @param id - ID de la persona a eliminar
   * @throws Error si la persona no existe
   */
  async execute(id: number): Promise<void> {
    const existingPerson = await this.readPersonRepository.findById(id)
    if (!existingPerson) {
      throw new Error('La persona no existe')
    }

    await this.deletePersonRepository.delete(id)
  }
}
