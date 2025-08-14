import { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import { CategoryRepositoryPort } from '../../domain/ports/category.repository.port.js'
import { TaskCategoryRepositoryPort } from '../../domain/ports/task-category.repository.port.js'

// Definición del tipo fuera de la clase
export interface CreateTaskPayload {
  objectiveId: number | null
  categoryIds: number[]
  parentTaskId?: number | null
  [key: string]: unknown
}

export interface TaskDto {
  id: number
  objectiveId: number | null
  parentTaskId: number | null
  complexityGrade: number | null
  developmentLevel: number | null
  developerId: number
  taskGid: string | null
  taskCode: string | null
  taskTitle: string | null
  description: string | null
  estimatedPessimisticMinutes: number | null
  estimatedOptimisticMinutes: number | null
  estimatedMinutes: number | null
  actualMinutes: number | null
  slackByComplexity: number | null
  slackByDevelopmentLevel: number | null
  implementationTimeMinutes: number | null
  incidentSlack: number | null
  assignedMinutes: number | null
  slackPercentageGc: number | null
  slackPercentageSdl: number | null
  slackPercentageTotal: number | null
  assignedActualMinutes: number | null
  status: 'in_progress' | 'done'
  startDate: unknown
  endDate: unknown
  deletedAt: unknown
  createdAt: unknown
  updatedAt: unknown
}

export interface CategoryDto {
  id: number
  categoryName: string
  categoryValue: string
  code: string
  workspaceId: number
  deletedAt: unknown
  createdAt: unknown
  updatedAt: unknown
}

/**
 * Caso de uso para la creación de tareas
 * Maneja la lógica de negocio para crear nuevas tareas y asociar categorías
 */
export class CreateTaskUseCase {
  /**
   * Inicializa el caso de uso con los repositorios necesarios
   * @param taskRepository - Repositorio de tareas
   * @param categoryRepository - Repositorio de categorías
   * @param taskCategoryRepository - Repositorio de relación tarea-categoría
   */
  constructor(
    private readonly taskRepository: TaskRepositoryPort,
    private readonly categoryRepository: CategoryRepositoryPort,
    private readonly taskCategoryRepository: TaskCategoryRepositoryPort
  ) {}

  /**
   * Crea una nueva tarea y asocia las categorías
   * @param payload - Datos de la tarea y arreglo de IDs de categorías
   * @returns {Promise<{task: TaskDto, categories: CategoryDto[]}>} Tarea creada con categorías asociadas
   */
  async execute(payload: CreateTaskPayload): Promise<{ task: TaskDto; categories: CategoryDto[] }> {
    const data = payload
    const objectiveCode = await this.taskRepository.getObjectiveCode(data.objectiveId ?? 0)
    const categories = (await this.categoryRepository.findByIds(data.categoryIds)) as CategoryDto[]
    const categoryCodes = categories.map((cat) => cat.code)

    // Obtener el siguiente número consecutivo para las tareas del objetivo
    const nextTaskNumber = await this.taskRepository.getNextTaskNumber(data.objectiveId ?? 0)
    const taskNumber = nextTaskNumber.toString().padStart(4, '0')

    const { categoryIds, ...taskData } = data
    const taskCode = `${objectiveCode}${categoryCodes.join('')}${taskNumber}`
    const task = (await this.taskRepository.create({ ...taskData, taskCode })) as TaskDto
    await this.taskCategoryRepository.createMany(task.id, categoryIds)
    return { task, categories }
  }
}
