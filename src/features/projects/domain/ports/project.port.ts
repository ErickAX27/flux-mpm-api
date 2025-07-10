import { Project, ProjectFilters } from '../interfaces/project.interface.js'

export interface ProjectRepositoryPort {
  create(project: Project): Promise<Project>
  findAll(filters?: ProjectFilters): Promise<Project[]>
  findById(id: number): Promise<Project | null>
  update(id: number, project: Partial<Project>): Promise<Project>
  delete(id: number): Promise<void>
  findByName(name: string): Promise<Project | null>
  updateAutoSync(id: number, autoSync: boolean): Promise<Project>
}
