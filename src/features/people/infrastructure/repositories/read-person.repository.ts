import { Person } from '../../domain/interfaces/person.interface.js'
import { ReadPersonPort } from '../../domain/ports/person.ports.js'
import PersonModel from '#models/person'

/**
 * Implementación del repositorio para la lectura de personas
 */
export class PersonRepository implements ReadPersonPort {
  /**
   * Obtiene todas las personas
   * @returns Promise<Person[]> - Lista de personas
   */
  async findAll(): Promise<Person[]> {
    const people = await PersonModel.all()
    return people.map((person) => ({
      id: person.id,
      firstName: person.firstName,
      lastName: person.lastName,
      secondLastName: person.secondLastName,
      curp: person.curp,
      rfc: person.rfc,
      phone: person.phone,
      personalEmail: person.personalEmail,
      birthDate: person.birthDate,
      createdAt: person.createdAt,
      updatedAt: person.updatedAt,
      deletedAt: person.deletedAt
    }))
  }

  /**
   * Obtiene una persona por su ID
   * @param id - ID de la persona a buscar
   * @returns Promise<Person | null> - La persona encontrada o null
   */
  async findById(id: number): Promise<Person | null> {
    const person = await PersonModel.find(id)
    if (!person) return null

    return {
      id: person.id,
      firstName: person.firstName,
      lastName: person.lastName,
      secondLastName: person.secondLastName,
      curp: person.curp,
      rfc: person.rfc,
      phone: person.phone,
      personalEmail: person.personalEmail,
      birthDate: person.birthDate,
      createdAt: person.createdAt,
      updatedAt: person.updatedAt,
      deletedAt: person.deletedAt
    }
  }
}
