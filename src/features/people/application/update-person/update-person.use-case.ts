import { Person } from '../../domain/interfaces/person.interface.js'
import { UpdatePersonPort, ReadPersonPort } from '../../domain/ports/person.ports.js'

/**
 * Caso de uso para la actualización de personas
 */
export class UpdatePersonUseCase {
  /**
   * Constructor del caso de uso
   * @param updatePersonRepository - Repositorio para la actualización de personas
   * @param readPersonRepository - Repositorio para la lectura de personas
   */
  constructor(
    private readonly updatePersonRepository: UpdatePersonPort,
    private readonly readPersonRepository: ReadPersonPort
  ) {}

  /**
   * Ejecuta el caso de uso para actualizar una persona
   * @param id - ID de la persona a actualizar
   * @param person - Datos actualizados de la persona
   * @returns Promise<Person> - La persona actualizada
   * @throws Error si la persona no existe
   */
  async execute(id: number, person: Partial<Person>): Promise<Person> {
    const existingPerson = await this.readPersonRepository.findById(id)
    if (!existingPerson) {
      throw new Error('La persona no existe')
    }

    return await this.updatePersonRepository.update(id, person)
  }
}
