import { Person } from '../../domain/interfaces/person.interface.js'
import { CreatePersonPort } from '../../domain/ports/person.ports.js'
import PersonModel from '#models/person'

/**
 * Implementación del repositorio para la creación de personas
 */
export class PersonRepository implements CreatePersonPort {
  /**
   * Crea una nueva persona
   * @param person - Datos de la persona a crear
   * @returns Promise<Person> - La persona creada
   */
  async create(person: Person): Promise<Person> {
    const newPerson = await PersonModel.create({
      firstName: person.firstName,
      lastName: person.lastName,
      secondLastName: person.secondLastName!,
      curp: person.curp,
      rfc: person.rfc,
      phone: person.phone,
      personalEmail: person.personalEmail,
      birthDate: person.birthDate
    })
    return newPerson
  }
}
