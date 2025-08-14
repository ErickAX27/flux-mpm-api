export interface TaskRepositoryPort {
  create(data: unknown): Promise<unknown>
  findAll(objectiveId?: number): Promise<unknown[]>
  findById(id: number): Promise<unknown | null>
  findByTaskGid(taskGid: string): Promise<unknown | null>
  findByProjectId(projectId: number): Promise<unknown[]>
  update(id: number, data: unknown): Promise<unknown>
  updateStatus(taskGid: string): Promise<unknown | null>
  delete(id: number): Promise<boolean>
  getObjectiveCode(objectiveId: number): Promise<string>
  countByParentAndObjective(
    parentTaskId: number | null,
    objectiveId: number | null
  ): Promise<number>
  getNextTaskNumber(objectiveId: number): Promise<number>
}
