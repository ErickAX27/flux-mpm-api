import { Person } from '../../domain/interfaces/person.interface.js'
import { UpdatePersonPort } from '../../domain/ports/person.ports.js'
import PersonModel from '#models/person'

/**
 * Implementación del repositorio para la actualización de personas
 */
export class PersonRepository implements UpdatePersonPort {
  /**
   * Actualiza una persona existente
   * @param id - ID de la persona a actualizar
   * @param person - Datos actualizados de la persona
   * @returns Promise<Person> - La persona actualizada
   */
  async update(id: number, person: Partial<Person>): Promise<Person> {
    const existingPerson = await PersonModel.findOrFail(id)

    const updateData: Partial<PersonModel> = {}

    if (person.firstName !== undefined) updateData.firstName = person.firstName
    if (person.lastName !== undefined) updateData.lastName = person.lastName
    if (person.secondLastName !== undefined) updateData.secondLastName = person.secondLastName
    if (person.curp !== undefined) updateData.curp = person.curp
    if (person.rfc !== undefined) updateData.rfc = person.rfc
    if (person.phone !== undefined) updateData.phone = person.phone
    if (person.personalEmail !== undefined) updateData.personalEmail = person.personalEmail
    if (person.birthDate !== undefined) updateData.birthDate = person.birthDate

    await existingPerson.merge(updateData).save()

    return {
      id: existingPerson.id,
      firstName: existingPerson.firstName,
      lastName: existingPerson.lastName,
      secondLastName: existingPerson.secondLastName,
      curp: existingPerson.curp,
      rfc: existingPerson.rfc,
      phone: existingPerson.phone,
      personalEmail: existingPerson.personalEmail,
      birthDate: existingPerson.birthDate,
      createdAt: existingPerson.createdAt,
      updatedAt: existingPerson.updatedAt,
      deletedAt: existingPerson.deletedAt
    }
  }
}
