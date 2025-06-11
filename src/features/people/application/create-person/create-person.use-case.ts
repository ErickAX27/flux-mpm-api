import { Person } from '../../domain/interfaces/person.interface.js'
import { CreatePersonPort } from '../../domain/ports/person.ports.js'

/**
 * Caso de uso para la creación de personas
 */
export class CreatePersonUseCase {
  /**
   * Constructor del caso de uso
   * @param personRepository - Repositorio para la creación de personas
   */
  constructor(private readonly personRepository: CreatePersonPort) {}

  /**
   * Ejecuta el caso de uso para crear una persona
   * @param person - Datos de la persona a crear
   * @returns Promise<Person> - La persona creada
   */
  async execute(person: Person): Promise<Person> {
    return await this.personRepository.create(person)
  }
}
