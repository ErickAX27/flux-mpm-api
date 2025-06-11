import { Person } from '../interfaces/person.interface.js'

/**
 * Puerto para la creación de personas
 */
export interface CreatePersonPort {
  create(person: Person): Promise<Person>
}

/**
 * Puerto para la lectura de personas
 */
export interface ReadPersonPort {
  findAll(): Promise<Person[]>
  findById(id: number): Promise<Person | null>
}

/**
 * Puerto para la actualización de personas
 */
export interface UpdatePersonPort {
  update(id: number, person: Partial<Person>): Promise<Person>
}

/**
 * Puerto para la eliminación de personas
 */
export interface DeletePersonPort {
  delete(id: number): Promise<void>
}
