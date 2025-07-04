export interface TaskRepositoryPort {
  create(data: unknown): Promise<unknown>
  findAll(objectiveId?: number): Promise<unknown[]>
  findById(id: number): Promise<unknown | null>
  update(id: number, data: unknown): Promise<unknown>
  delete(id: number): Promise<boolean>
  getObjectiveCode(objectiveId: number): Promise<string>
  countByParentAndObjective(
    parentTaskId: number | null,
    objectiveId: number | null
  ): Promise<number>
}
