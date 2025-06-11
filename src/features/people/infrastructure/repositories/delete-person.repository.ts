import Person from '#models/person'
import { DeletePersonPort } from '../../domain/ports/person.ports.js'

/**
 * Implementación del repositorio para la eliminación de personas
 */
export class PersonRepository implements DeletePersonPort {
  /**
   * Elimina una persona de la base de datos (soft delete)
   * @param id - ID de la persona a eliminar
   */
  async delete(id: number): Promise<void> {
    const person = await Person.findOrFail(id)
    await person.delete()
  }
}
