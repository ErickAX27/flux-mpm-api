import { Person } from '../../domain/interfaces/person.interface.js'
import { ReadPersonPort } from '../../domain/ports/person.ports.js'

/**
 * Caso de uso para la lectura de personas
 */
export class ReadPersonUseCase {
  /**
   * Constructor del caso de uso
   * @param personRepository - Repositorio para la lectura de personas
   */
  constructor(private readonly personRepository: ReadPersonPort) {}

  /**
   * Obtiene todas las personas
   * @returns Promise<Person[]> - Lista de personas
   */
  async findAll(): Promise<Person[]> {
    return await this.personRepository.findAll()
  }

  /**
   * Obtiene una persona por su ID
   * @param id - ID de la persona a buscar
   * @returns Promise<Person | null> - La persona encontrada o null
   */
  async findById(id: number): Promise<Person | null> {
    return await this.personRepository.findById(id)
  }
}
