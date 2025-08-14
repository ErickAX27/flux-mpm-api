import type { AsanaTokenServiceInterface } from '../../../asana/domain/interfaces/asana-token-service.interface.js'
import type { AsanaProjectServiceInterface } from '../../../asana/domain/interfaces/asana-project-service.interface.js'
import type { AsanaObjectiveServiceInterface } from '../../../asana/domain/interfaces/asana-objective-service.interface.js'
import type { AsanaTaskServiceInterface } from '../../../asana/domain/interfaces/asana-task-service.interface.js'
import type { AsanaWebhookServiceInterface } from '../../../asana/domain/interfaces/asana-webhook-service.interface.js'
import type { ProjectRepositoryPort } from '../../domain/ports/project.port.js'
import type {
  ReadObjectivePort,
  UpdateObjectivePort
} from '../../../objectives/domain/ports/objective.ports.js'
import type { TaskRepositoryPort } from '../../../tasks/domain/ports/task.repository.port.js'
import type { Project } from '../../domain/interfaces/project.interface.js'
import axios from 'axios'
import TaskModel from '#models/task'
import Developer from '#models/developer'

/**
 * Interface para las tareas a sincronizar con Asana
 */
export interface SyncTask {
  id: number
  taskCode: string
  taskTitle: string
  description?: string
  taskGid?: string
  developerId?: number
}

/**
 * Caso de uso para sincronizar proyectos con Asana
 * Maneja la lógica de negocio para crear o actualizar proyectos en Asana
 */
export class AsanaSyncUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface
  private readonly asanaProjectService: AsanaProjectServiceInterface
  private readonly asanaObjectiveService: AsanaObjectiveServiceInterface
  private readonly asanaTaskService: AsanaTaskServiceInterface
  private readonly asanaWebhookService: AsanaWebhookServiceInterface
  private readonly projectRepository: ProjectRepositoryPort
  private readonly objectiveRepository: ReadObjectivePort & UpdateObjectivePort
  private readonly taskRepository: TaskRepositoryPort

  /**
   * Constructor del caso de uso
   * @param {AsanaTokenServiceInterface} asanaTokenService - Servicio de tokens de Asana
   * @param {AsanaProjectServiceInterface} asanaProjectService - Servicio de proyectos de Asana
   * @param {AsanaObjectiveServiceInterface} asanaObjectiveService - Servicio de objetivos de Asana
   * @param {AsanaTaskServiceInterface} asanaTaskService - Servicio de tareas de Asana
   * @param {AsanaWebhookServiceInterface} asanaWebhookService - Servicio de webhooks de Asana
   * @param {ProjectRepositoryPort} projectRepository - Repositorio de proyectos
   * @param {ReadObjectivePort & UpdateObjectivePort} objectiveRepository - Repositorio de objetivos
   * @param {TaskRepositoryPort} taskRepository - Repositorio de tareas
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    asanaProjectService: AsanaProjectServiceInterface,
    asanaObjectiveService: AsanaObjectiveServiceInterface,
    asanaTaskService: AsanaTaskServiceInterface,
    asanaWebhookService: AsanaWebhookServiceInterface,
    projectRepository: ProjectRepositoryPort,
    objectiveRepository: ReadObjectivePort & UpdateObjectivePort,
    taskRepository: TaskRepositoryPort
  ) {
    this.asanaTokenService = asanaTokenService
    this.asanaProjectService = asanaProjectService
    this.asanaObjectiveService = asanaObjectiveService
    this.asanaTaskService = asanaTaskService
    this.asanaWebhookService = asanaWebhookService
    this.projectRepository = projectRepository
    this.objectiveRepository = objectiveRepository
    this.taskRepository = taskRepository
  }

  /**
   * Sincroniza un proyecto con Asana, incluyendo sus objetivos
   * @param {number} projectId - ID del proyecto a sincronizar
   * @param {number} userId - ID del usuario autenticado
   * @returns {Promise<Project>} Proyecto actualizado con el GID de Asana
   * @throws {Error} Si el token de Asana está expirado o no existe
   * @throws {Error} Si el proyecto no existe
   */
  async execute(projectId: number, userId: number): Promise<Project> {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Obtener el proyecto con su workspace
    const project = await this.projectRepository.findById(projectId)
    if (!project) {
      throw new Error('Proyecto no encontrado')
    }
    // Verificar que el proyecto tiene un workspace asignado
    if (!project.workspace) {
      throw new Error('El proyecto no tiene un workspace de Asana asignado')
    }

    // Obtener el GID del usuario de Asana
    const userGid = await this.getUserAsanaGid(accessToken)

    // Obtener el workspace GID del workspace del proyecto
    const workspaceGid = project.workspace.workspaceGid

    let projectGid: string

    // Si el proyecto ya tiene un GID, actualizarlo en Asana
    if (project.projectGid) {
      projectGid = await this.asanaProjectService.updateProject(
        accessToken,
        project.projectGid,
        project.name,
        project.description || ''
      )
    } else {
      // Si no tiene GID, crear un nuevo proyecto en Asana
      projectGid = await this.asanaProjectService.createProject(
        accessToken,
        project.name,
        project.description || '',
        workspaceGid,
        project.teamGid || undefined
      )
    }

    // Actualizar el proyecto con el GID de Asana
    const updatedProject = await this.projectRepository.update(projectId, {
      projectGid
    })

    // Verificar si existe un webhook activo para el proyecto
    await this.checkAndUpdateWebhookStatus(projectId, projectGid, accessToken, workspaceGid)

    // Sincronizar objetivos del proyecto
    await this.syncProjectObjectives(projectId, projectGid, accessToken, userGid)

    return updatedProject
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
   * Sincroniza los objetivos y sus tareas como subtareas en Asana
   * @param {number} projectId - ID del proyecto
   * @param {string} projectGid - GID del proyecto en Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} userGid - GID del usuario que será assignee
   * @private
   */
  private async syncProjectObjectives(
    projectId: number,
    projectGid: string,
    accessToken: string,
    userGid: string
  ): Promise<void> {
    // Obtener todos los objetivos del proyecto
    const objectives = await this.objectiveRepository.findByProjectId(projectId)

    // Obtener objetivos existentes en Asana para este proyecto
    const asanaObjectives = await this.asanaObjectiveService.getProjectObjectives(
      accessToken,
      projectGid
    )

    // Crear un mapa de objetivos de Asana por nombre para facilitar la búsqueda
    const asanaObjectivesMap = new Map(asanaObjectives.map((obj) => [obj.name, obj]))

    // Procesar cada objetivo del proyecto
    for (const objective of objectives) {
      // Crear el nombre del objetivo concatenando el código al principio
      const objectiveName = `${objective.code} ${objective.name}`
      const objectiveDescription = objective.objective

      // Verificar si el objetivo ya existe en Asana
      const existingAsanaObjective = asanaObjectivesMap.get(objectiveName)
      let objectiveGid: string

      if (existingAsanaObjective) {
        // Si existe, actualizar el objetivo en Asana
        await this.asanaObjectiveService.updateObjective(
          accessToken,
          existingAsanaObjective.gid,
          objectiveName,
          objectiveDescription
        )
        objectiveGid = existingAsanaObjective.gid
        // Actualizar el GID en la base de datos si no lo tiene
        if (!objective.objectiveGid) {
          await this.objectiveRepository.update(objective.id!, {
            objectiveGid: existingAsanaObjective.gid
          })
        }
      } else {
        // Si no existe, crear un nuevo objetivo en Asana con el assignee
        objectiveGid = await this.asanaObjectiveService.createObjective(
          accessToken,
          projectGid,
          objectiveName,
          objectiveDescription,
          userGid
        )
        // Guardar el GID en la base de datos
        await this.objectiveRepository.update(objective.id!, {
          objectiveGid
        })
      }

      // --- Sincronizar las tasks de este objective como subtareas ---
      const tasks = await this.taskRepository.findAll(objective.id)
      const asanaSubtasks = await this.asanaTaskService.getObjectiveTasks(accessToken, objectiveGid)
      const asanaSubtasksMap = new Map(asanaSubtasks.map((t) => [t.name, t]))
      for (const taskData of tasks as SyncTask[]) {
        const taskName = `${taskData.taskCode} ${taskData.taskTitle}`
        const taskDescription = taskData.description || ''
        const dbTask = await TaskModel.find(taskData.id)
        let completed = false
        if (dbTask && dbTask.status) {
          completed = dbTask.status === 'done'
        }
        let assigneeGid: string | undefined
        if (dbTask && dbTask.developerId) {
          const developer = await Developer.find(dbTask.developerId)
          if (developer && developer.asanaAccountGid) {
            assigneeGid = developer.asanaAccountGid
          }
        }
        // Si no hay developer, dejarlo vacío
        const existingAsanaSubtask = asanaSubtasksMap.get(taskName)
        if (existingAsanaSubtask) {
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
            objectiveGid // parentTaskGid: el epic
          )
          await this.taskRepository.update(taskData.id, {
            taskGid
          })
        }
      }
      // --- Fin sincronización subtareas ---
    }
  }

  /**
   * Verifica si existe un webhook activo para el proyecto y actualiza el campo webhookOn
   * @param {number} projectId - ID del proyecto local
   * @param {string} projectGid - GID del proyecto en Asana
   * @param {string} accessToken - Token de acceso de Asana
   * @param {string} workspaceGid - GID del workspace de Asana
   * @private
   */
  private async checkAndUpdateWebhookStatus(
    projectId: number,
    projectGid: string,
    accessToken: string,
    workspaceGid: string
  ): Promise<void> {
    try {
      // Obtener todos los webhooks del proyecto
      const webhooks = await this.asanaWebhookService.getWebhooks(
        accessToken,
        projectGid,
        workspaceGid
      )

      // Verificar si hay al menos un webhook activo
      const hasActiveWebhook = webhooks.some((webhook) => webhook.active)

      // Actualizar el campo webhookOn del proyecto
      await this.projectRepository.update(projectId, {
        webhookOn: hasActiveWebhook
      })

      console.error(
        `Webhook status updated for project ${projectId}: ${hasActiveWebhook ? 'active' : 'inactive'}`
      )
    } catch (error) {
      console.error(`Error checking webhook status for project ${projectId}:`, error)
      // Si hay un error al verificar webhooks, marcar como inactivo
      await this.projectRepository.update(projectId, {
        webhookOn: false
      })
    }
  }
}
