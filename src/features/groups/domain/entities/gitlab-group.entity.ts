import { DateTime } from 'luxon'

/**
 * Entidad de dominio para grupos de GitLab
 * Representa un grupo de GitLab con toda su lógica de negocio
 */
export class GitlabGroupEntity {
  private _id?: number
  private _name: string
  private _gitlabId?: number | null
  private _path: string
  private _description?: string | null
  private _visibility: 'private' | 'public' | 'internal'
  private _parentGroupId?: number | null
  private _workspaceId: number
  private _createdAt?: DateTime
  private _updatedAt?: DateTime
  private _deletedAt?: DateTime | null

  /**
   * Constructor para crear una nueva entidad de grupo de GitLab
   * @param name - Nombre del grupo
   * @param path - Ruta del grupo
   * @param visibility - Visibilidad del grupo
   * @param workspaceId - ID del workspace
   * @param gitlabId - ID del grupo en GitLab
   * @param description - Descripción del grupo
   * @param parentGroupId - ID del grupo padre si es un subgrupo
   * @param id - ID único del grupo
   * @param createdAt - Fecha de creación
   * @param updatedAt - Fecha de última actualización
   * @param deletedAt - Fecha de eliminación (soft delete)
   */
  constructor(
    name: string,
    path: string,
    visibility: 'private' | 'public' | 'internal',
    workspaceId: number,
    gitlabId?: number | null,
    description?: string | null,
    parentGroupId?: number | null,
    id?: number,
    createdAt?: DateTime,
    updatedAt?: DateTime,
    deletedAt?: DateTime | null
  ) {
    this._name = name
    this._path = path
    this._visibility = visibility
    this._workspaceId = workspaceId
    this._gitlabId = gitlabId
    this._description = description
    this._parentGroupId = parentGroupId
    this._id = id
    this._createdAt = createdAt
    this._updatedAt = updatedAt
    this._deletedAt = deletedAt
  }

  // Getters
  /**
   * Obtiene el ID único del grupo
   * @returns El ID del grupo o undefined si no está definido
   */
  get id(): number | undefined {
    return this._id
  }

  /**
   * Obtiene el nombre del grupo
   * @returns El nombre del grupo
   */
  get name(): string {
    return this._name
  }

  /**
   * Obtiene el ID del grupo en GitLab
   * @returns El ID de GitLab o null/undefined si no está definido
   */
  get gitlabId(): number | null | undefined {
    return this._gitlabId
  }

  /**
   * Obtiene la ruta del grupo
   * @returns La ruta del grupo
   */
  get path(): string {
    return this._path
  }

  /**
   * Obtiene la descripción del grupo
   * @returns La descripción del grupo o null/undefined si no está definida
   */
  get description(): string | null | undefined {
    return this._description
  }

  /**
   * Obtiene la visibilidad del grupo
   * @returns La visibilidad del grupo (private, public, o internal)
   */
  get visibility(): 'private' | 'public' | 'internal' {
    return this._visibility
  }

  /**
   * Obtiene el ID del grupo padre si es un subgrupo
   * @returns El ID del grupo padre o null/undefined si no es un subgrupo
   */
  get parentGroupId(): number | null | undefined {
    return this._parentGroupId
  }

  /**
   * Obtiene el ID del workspace al que pertenece
   * @returns El ID del workspace
   */
  get workspaceId(): number {
    return this._workspaceId
  }

  /**
   * Obtiene la fecha de creación
   * @returns La fecha de creación o undefined si no está definida
   */
  get createdAt(): DateTime | undefined {
    return this._createdAt
  }

  /**
   * Obtiene la fecha de última actualización
   * @returns La fecha de actualización o undefined si no está definida
   */
  get updatedAt(): DateTime | undefined {
    return this._updatedAt
  }

  /**
   * Obtiene la fecha de eliminación (soft delete)
   * @returns La fecha de eliminación o null/undefined si no está eliminado
   */
  get deletedAt(): DateTime | null | undefined {
    return this._deletedAt
  }

  // Métodos de negocio
  /**
   * Verifica si el grupo existe en GitLab
   * @returns true si el grupo existe en GitLab, false en caso contrario
   */
  isExistingInGitlab(): boolean {
    return this._gitlabId !== null && this._gitlabId !== undefined
  }

  /**
   * Verifica si el grupo es un subgrupo
   * @returns true si es un subgrupo, false en caso contrario
   */
  isSubgroup(): boolean {
    return this._parentGroupId !== null && this._parentGroupId !== undefined
  }

  /**
   * Actualiza el ID de GitLab después de crear el grupo
   * @param gitlabId - ID del grupo en GitLab
   */
  setGitlabId(gitlabId: number): void {
    this._gitlabId = gitlabId
  }

  /**
   * Convierte la entidad a un objeto plano
   * @returns Objeto plano con todas las propiedades del grupo
   */
  toJSON(): Record<string, unknown> {
    return {
      id: this._id,
      name: this._name,
      gitlabId: this._gitlabId,
      path: this._path,
      description: this._description,
      visibility: this._visibility,
      parentGroupId: this._parentGroupId,
      workspaceId: this._workspaceId,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
      deletedAt: this._deletedAt
    }
  }
}
