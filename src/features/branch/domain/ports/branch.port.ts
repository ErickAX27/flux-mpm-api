import {
  Branch,
  BranchFilters,
  CreateBranchRequest,
  UpdateBranchRequest
} from '../interfaces/branch.interface.js'

export interface BranchRepositoryPort {
  create(branch: CreateBranchRequest): Promise<Branch>
  findAll(filters?: BranchFilters): Promise<Branch[]>
  findById(id: number): Promise<Branch | null>
  update(id: number, branch: UpdateBranchRequest): Promise<Branch>
  delete(id: number): Promise<void>
  findByName(name: string, repositoryId: number): Promise<Branch | null>
  findByRepositoryId(repositoryId: number): Promise<Branch[]>
  findByTaskId(taskId: number): Promise<Branch[]>
  findDefaultBranch(repositoryId: number): Promise<Branch | null>
}
