import type { ReadDeveloperPort } from '../../../developers/domain/ports/developer.ports.js'
import type { AsanaTaskServiceInterface } from '../../../asana/domain/interfaces/asana-task-service.interface.js'
import type { TaskRepositoryPort } from '../../../tasks/domain/ports/task.repository.port.js'
import TaskModel from '#models/task'

/**
 * Representa una tarea a sincronizar con Asana.
 */
export interface SyncTask {
  id: number
  name: string
  description: string
  developerId?: number
  taskGid?: string
  objectiveId?: string
}

/**
 * Caso de uso para sincronizar proyectos con Asana
 * Maneja la lógica de negocio para sincronizar proyectos y sus tareas con Asana
 */
export class AsanaSyncUseCase {
  private readonly developerRepository: ReadDeveloperPort
  private readonly asanaTaskService: AsanaTaskServiceInterface
  private readonly taskRepository: TaskRepositoryPort

  /**
   * Constructor del caso de uso
   * @param {ReadDeveloperPort} developerRepository - Repositorio de developers
   * @param {AsanaTaskServiceInterface} asanaTaskService - Servicio de tareas de Asana
   * @param {TaskRepositoryPort} taskRepository - Repositorio de tareas
   */
  constructor(
    developerRepository: ReadDeveloperPort,
    asanaTaskService: AsanaTaskServiceInterface,
    taskRepository: TaskRepositoryPort
  ) {
    this.developerRepository = developerRepository
    this.asanaTaskService = asanaTaskService
    this.taskRepository = taskRepository
  }

  /**
   * Sincroniza los objetivos y tareas de un proyecto con Asana
   * @param accessToken Token de acceso de Asana
   * @param projectGid GID del proyecto en Asana
   * @param tasks Lista de tareas a sincronizar
   */
  async syncProjectObjectives(
    accessToken: string,
    projectGid: string,
    tasks: SyncTask[]
  ): Promise<void> {
    const asanaSubtasks = await this.asanaTaskService.getProjectTasks(accessToken, projectGid)
    const asanaSubtasksMap = new Map(
      asanaSubtasks.map((t: { gid: string; name: string; notes: string; parent?: string }) => [
        t.name,
        t
      ])
    )
    for (const taskData of tasks) {
      const developer = taskData.developerId
        ? await this.developerRepository.findById(taskData.developerId)
        : null
      const assigneeGid = developer?.asanaAccountGid || undefined
      const taskName = taskData.name
      const taskDescription = taskData.description || ''
      const existingAsanaSubtask = asanaSubtasksMap.get(taskName)
      const objectiveGid = taskData.objectiveId

      if (existingAsanaSubtask) {
        // Consultar el status real de la base de datos para esta tarea
        const dbTask = await TaskModel.find(taskData.id)
        let completed = false
        if (dbTask && dbTask.status) {
          completed = dbTask.status === 'done'
        }
        await this.asanaTaskService.updateTask(
          accessToken,
          existingAsanaSubtask.gid,
          taskName,
          taskDescription,
          completed
        )
        if (!taskData.taskGid) {
          await this.taskRepository.update(taskData.id, {
            taskGid: existingAsanaSubtask.gid
          })
        }
      } else {
        const taskGid = await this.asanaTaskService.createTask(
          accessToken,
          projectGid,
          taskName,
          taskDescription,
          assigneeGid,
          objectiveGid
        )
        await this.taskRepository.update(taskData.id, {
          taskGid
        })
      }
    }
  }
}
