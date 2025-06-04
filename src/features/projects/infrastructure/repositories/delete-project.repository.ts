import { Project } from '../../domain/interfaces/project.interface.js'
import { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import ProjectModel from '#models/project'
import { DateTime } from 'luxon'

/**
 * Repositorio para operaciones de eliminación de proyectos
 * Implementa el patrón de diseño Repository para manejar la persistencia de proyectos
 */
export class ProjectRepository implements ProjectRepositoryPort {
  /**
   * Realiza un soft delete de un proyecto
   * @param {number} id - ID del proyecto a eliminar
   * @throws {Error} Si el proyecto no existe o ya ha sido eliminado
   * @returns {Promise<void>}
   */
  async delete(id: number): Promise<void> {
    const project = await ProjectModel.query().where('id', id).whereNull('deleted_at').first()
    if (!project) {
      throw new Error('Proyecto no encontrado o ya eliminado')
    }
    project.deletedAt = DateTime.now()
    await project.save()
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async create(): Promise<Project> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async findAll(): Promise<Project[]> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async findById(): Promise<Project | null> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async update(): Promise<Project> {
    throw new Error('Método no implementado en este repositorio')
  }

  /**
   * Método no implementado en este repositorio
   * @throws {Error} Siempre lanza un error indicando que el método no está implementado
   */
  async findByName(): Promise<Project | null> {
    throw new Error('Método no implementado en este repositorio')
  }
}
