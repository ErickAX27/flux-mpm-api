export interface TaskCategoryRepositoryPort {
  createMany(taskId: number, categoryIds: number[]): Promise<void>
  deleteByTaskId(taskId: number): Promise<void>
}
