export interface CategoryRepositoryPort {
  findByIds(ids: number[]): Promise<unknown[]>
}
