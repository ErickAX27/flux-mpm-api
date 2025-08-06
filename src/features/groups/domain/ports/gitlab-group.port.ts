import { GitlabGroup, GitlabGroupFilters } from '../interfaces/gitlab-group.interface.js'

export interface GitlabGroupRepositoryPort {
  create(group: GitlabGroup): Promise<GitlabGroup>
  findAll(filters?: GitlabGroupFilters): Promise<GitlabGroup[]>
  findById(id: number): Promise<GitlabGroup | null>
  update(id: number, group: Partial<GitlabGroup>): Promise<GitlabGroup>
  delete(id: number): Promise<void>
  findByName(name: string, workspaceId: number): Promise<GitlabGroup | null>
  findByGitlabId(gitlabId: number): Promise<GitlabGroup | null>
  findWithSubgroups(workspaceId: number): Promise<GitlabGroup[]>
}
