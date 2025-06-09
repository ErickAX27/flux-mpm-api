import { Developer } from '../interfaces/developer.interface.js'

/**
 * Puerto para la creación de desarrolladores
 */
export interface CreateDeveloperPort {
  create(developer: Developer): Promise<Developer>
}

/**
 * Puerto para la lectura de desarrolladores
 */
export interface ReadDeveloperPort {
  findAll(): Promise<Developer[]>
  findById(id: number): Promise<Developer | null>
}

/**
 * Puerto para la actualización de desarrolladores
 */
export interface UpdateDeveloperPort {
  update(id: number, developer: Partial<Developer>): Promise<Developer>
}

/**
 * Puerto para la eliminación de desarrolladores
 */
export interface DeleteDeveloperPort {
  delete(id: number): Promise<void>
}
