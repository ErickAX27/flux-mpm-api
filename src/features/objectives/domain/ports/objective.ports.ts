import {
  Objective,
  CreateObjectiveDto,
  UpdateObjectiveDto
} from '../interfaces/objective.interface.js'

export interface CreateObjectivePort {
  create(objective: CreateObjectiveDto): Promise<Objective>
}

export interface ReadObjectivePort {
  findAll(): Promise<Objective[]>
  findById(id: number): Promise<Objective | null>
  findByProjectId(projectId: number): Promise<Objective[]>
}

export interface UpdateObjectivePort {
  update(id: number, objective: UpdateObjectiveDto): Promise<Objective>
}

export interface DeleteObjectivePort {
  delete(id: number): Promise<void>
}
