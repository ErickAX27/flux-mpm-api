import axios from 'axios'
import TaskModel from '#models/task'
import type { AsanaTokenServiceInterface } from '../../../asana/domain/interfaces/asana-token-service.interface.js'
import type { AsanaTaskServiceInterface } from '../../../asana/domain/interfaces/asana-task-service.interface.js'
import type { TaskRepositoryPort } from '../../domain/ports/task.repository.port.js'
import type {
  ReadObjectivePort,
  UpdateObjectivePort
} from '../../../objectives/domain/ports/objective.ports.js'
import type { ProjectRepositoryPort } from '../../../projects/domain/ports/project.port.js'

/**
 * Interface para las tareas a sincronizar con Asana
 */
export interface SyncTask {
  id: number
  taskCode: string
  taskTitle: string
  description?: string
  taskGid?: string
}

/**
 * Caso de uso para sincronizar tareas con Asana
 * Maneja la lógica de negocio para crear y actualizar tareas en Asana
 */
export class AsanaSyncTaskUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface
  private readonly asanaTaskService: AsanaTaskServiceInterface
  private readonly projectRepository: ProjectRepositoryPort
  private readonly objectiveRepository: ReadObjectivePort & UpdateObjectivePort
  private readonly taskRepository: TaskRepositoryPort

  /**
   * Constructor del caso de uso
   * @param asanaTokenService Servicio de tokens de Asana
   * @param asanaTaskService Servicio de tareas de Asana
   * @param projectRepository Repositorio de proyectos
   * @param objectiveRepository Repositorio de objetivos
   * @param taskRepository Repositorio de tareas
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    asanaTaskService: AsanaTaskServiceInterface,
    projectRepository: ProjectRepositoryPort,
    objectiveRepository: ReadObjectivePort & UpdateObjectivePort,
    taskRepository: TaskRepositoryPort
  ) {
    this.asanaTokenService = asanaTokenService
    this.asanaTaskService = asanaTaskService
    this.projectRepository = projectRepository
    this.objectiveRepository = objectiveRepository
    this.taskRepository = taskRepository
  }

  /**
   * Sincroniza las tareas de un objetivo con Asana
   * @param {number} objectiveId - ID del objetivo cuyas tareas se van a sincronizar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<void>} Promesa que resuelve cuando la sincronización está completa
   * @throws {Error} Si el token de Asana está expirado o no existe
   * @throws {Error} Si el objetivo no existe o no tiene GID de Asana
   */
  async execute(objectiveId: number, userId: number): Promise<void> {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Obtener el objetivo
    const objective = await this.objectiveRepository.findById(objectiveId)
    if (!objective) {
      throw new Error('Objetivo no encontrado')
    }

    // Verificar que el objetivo tiene un GID de Asana
    if (!objective.objectiveGid) {
      throw new Error(
        'El objetivo debe estar sincronizado con Asana antes de sincronizar sus tareas'
      )
    }

    // Obtener el proyecto del objetivo
    const project = await this.projectRepository.findById(objective.projectId)
    if (!project) {
      throw new Error('Proyecto no encontrado')
    }

    // Verificar que el proyecto pertenece al usuario
    if (project.userId !== userId) {
      throw new Error('No tiene permisos para sincronizar este objetivo')
    }

    // Obtener el GID del usuario de Asana
    const userGid = await this.getUserAsanaGid(accessToken)

    // Sincronizar tareas del objetivo
    await this.syncObjectiveTasks(
      objectiveId,
      objective.objectiveGid,
      project.projectGid!,
      accessToken,
      userGid
    )
  }

  /**
   * Obtiene el GID del usuario autenticado en Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @returns {Promise<string>} GID del usuario en Asana
   * @private
   */
  private async getUserAsanaGid(accessToken: string): Promise<string> {
    try {
      const response = await axios.get('https://app.asana.com/api/1.0/users/me', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })
      return response.data.data.gid
    } catch (error) {
      console.error('Error al obtener GID del usuario de Asana:', error)
      // Si no se puede obtener el GID del usuario, continuar sin assignee
      return ''
    }
  }

  /**
   * Sincroniza las tareas de un objetivo con Asana
   * @param {number} objectiveId - ID del objetivo
   * @param {string} objectiveGid - GID del objetivo en Asana
   * @param {string} projectGid - GID del proyecto en Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} userGid - GID del usuario que será assignee de las tareas
   * @private
   */
  private async syncObjectiveTasks(
    objectiveId: number,
    objectiveGid: string,
    projectGid: string,
    accessToken: string,
    userGid: string
  ): Promise<void> {
    // Obtener todas las tareas del objetivo
    const tasks = await this.taskRepository.findAll(objectiveId)

    // Obtener tareas existentes en Asana para este objetivo
    const asanaTasks = await this.asanaTaskService.getObjectiveTasks(accessToken, objectiveGid)

    // Crear un mapa de tareas de Asana por nombre para facilitar la búsqueda
    const asanaTasksMap = new Map(asanaTasks.map((task) => [task.name, task]))

    // Procesar cada tarea del objetivo
    for (const task of tasks) {
      // Usa el tipo SyncTask si está disponible
      const taskData = task as SyncTask

      // Crear el nombre de la tarea concatenando el código al principio
      const taskName = `${taskData.taskCode} ${taskData.taskTitle}`
      const taskDescription = taskData.description || ''

      // Verificar si la tarea ya existe en Asana
      const existingAsanaTask = asanaTasksMap.get(taskName)

      if (existingAsanaTask) {
        // Consulta la tarea directamente del modelo ORM
        const dbTask = await TaskModel.find(taskData.id)
        let completed = false
        if (dbTask && dbTask.status) {
          completed = dbTask.status === 'done'
        }
        await this.asanaTaskService.updateTask(
          accessToken,
          existingAsanaTask.gid,
          taskName,
          taskDescription,
          completed
        )

        // Actualizar el GID en la base de datos si no lo tiene
        if (!taskData.taskGid) {
          await this.taskRepository.update(taskData.id, {
            taskGid: existingAsanaTask.gid
          })
        }
      } else {
        // Si no existe, crear una nueva tarea en Asana
        const taskGid = await this.asanaTaskService.createTask(
          accessToken,
          projectGid,
          taskName,
          taskDescription,
          userGid,
          objectiveGid
        )

        // Guardar el GID en la base de datos
        await this.taskRepository.update(taskData.id, {
          taskGid
        })
      }
    }
  }
}
