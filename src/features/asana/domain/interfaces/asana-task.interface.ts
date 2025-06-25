export interface AsanaTaskInterface {
  id?: number
  projectId: number
  gid: string
  name: string
  notes?: string | null
  completed: boolean
  completedAt?: Date | null
  createdAt?: Date
  updatedAt?: Date
  deletedAt?: Date | null
}
