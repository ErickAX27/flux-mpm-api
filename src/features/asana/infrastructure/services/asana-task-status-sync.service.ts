import Task from '#models/task'
import { AsanaTokenService } from './asana-token.service.js'
import { AsanaTaskService } from './asana-task.service.js'
import { AsanaTokenRepository } from '../repositories/asana-token.repository.js'

/**
 * Servicio para sincronizar el estatus de tareas entre Asana y la base de datos local.
 */
export class AsanaTaskStatusSyncService {
  /**
   * Crea una nueva instancia del servicio de sincronización de estatus de tareas de Asana.
   * @param asanaTokenService Servicio para obtener y validar tokens de Asana.
   * @param asanaTaskService Servicio para interactuar con tareas de Asana.
   */
  constructor(
    private readonly asanaTokenService = new AsanaTokenService(new AsanaTokenRepository()),
    private readonly asanaTaskService = new AsanaTaskService()
  ) {}

  /**
   * Sincroniza el estatus de una tarea entre Asana y la base de datos
   * @param taskGid GID de la tarea en Asana
   * @returns Promise<boolean> true si se actualizó, false si no
   */
  async syncStatusFromAsana(taskGid: string): Promise<boolean> {
    // Buscar la tarea en la base de datos
    const task = await Task.query().where('task_gid', taskGid).first()
    if (!task) return false

    // Obtener el accessToken del developerId
    const developerId = task.developerId
    if (!developerId) return false

    // Instanciar el repositorio de tokens (ajustar según tu DI)
    const accessToken = await this.asanaTokenService.getValidToken(developerId)

    // Consultar el estatus real en Asana
    const asanaTask = await this.asanaTaskService.getTaskByGid(accessToken, taskGid)
    const asanaStatus = asanaTask.completed ? 'done' : 'in_progress'

    // Actualizar el campo status si es diferente
    if (task.status !== asanaStatus) {
      task.status = asanaStatus
      await task.save()
      return true
    }
    return false
  }
}
