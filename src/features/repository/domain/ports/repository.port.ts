import {
  Repository,
  RepositoryFilters,
  CreateRepositoryRequest,
  UpdateRepositoryRequest,
  AddDeveloperRequest,
  RemoveDeveloperRequest,
  Developer
} from '../interfaces/repository.interface.js'

export interface RepositoryRepositoryPort {
  create(repository: CreateRepositoryRequest): Promise<Repository>
  findAll(filters?: RepositoryFilters): Promise<Repository[]>
  findById(id: number): Promise<Repository | null>
  update(id: number, repository: UpdateRepositoryRequest): Promise<Repository>
  delete(id: number): Promise<void>
  findByName(name: string, projectId: number): Promise<Repository | null>
  findByGitlabId(gitlabId: number): Promise<Repository | null>
  findByProjectId(projectId: number): Promise<Repository[]>
  addDeveloper(request: AddDeveloperRequest, userId: number): Promise<void>
  removeDeveloper(request: RemoveDeveloperRequest, userId: number): Promise<void>
  getRepositoryDevelopers(repositoryId: number): Promise<Developer[]>
}
