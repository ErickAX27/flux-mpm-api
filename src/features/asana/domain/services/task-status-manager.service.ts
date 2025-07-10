import Task from '#models/task'
import { DateTime } from 'luxon'

/**
 * Servicio para manejar el estado de las tareas de manera inteligente
 */
export class TaskStatusManagerService {
  private processedEvents = new Map<string, Set<string>>()

  /**
   * Actualiza el estado de una tarea basado en el evento de Asana
   * @param taskGid GID de la tarea en Asana
   * @param action Acción realizada
   * @param change Cambio específico (opcional)
   * @param change.field Campo del cambio (por ejemplo, 'completed')
   * @param eventDate Fecha del evento
   * @param change.action Acción del cambio (por ejemplo, 'changed')
   * @param resourceSubtype Subtipo de recurso del evento de Asana (opcional)
   * @returns Promise<boolean> true si se actualizó, false si no
   */
  async updateTaskStatus(
    taskGid: string,
    action: string,
    change?: { field: string; action: string },
    eventDate?: DateTime,
    resourceSubtype?: string // <-- nuevo parámetro opcional
  ): Promise<boolean> {
    try {
      // Buscar la tarea
      const task = await Task.query().where('task_gid', taskGid).first()
      if (!task) {
        console.error(`⚠️ Tarea no encontrada en la base de datos: ${taskGid}`)
        return false
      }

      // Crear una clave única para este evento
      const eventKey = this.createEventKey(taskGid, action, change, eventDate)

      // Verificar si ya procesamos este evento
      if (this.isEventProcessed(taskGid, eventKey)) {
        console.error(`🔄 Evento ya procesado, saltando: ${eventKey}`)
        return false
      }

      // Marcar el evento como procesado
      this.markEventAsProcessed(taskGid, eventKey)

      // Determinar el nuevo estado basado en la acción y el cambio
      const newStatus = this.determineNewStatus(action, change, task.status, resourceSubtype)

      if (newStatus !== task.status) {
        task.status = newStatus as 'done' | 'in_progress'
        await task.save()
        console.error(`✅ Estado de tarea actualizado: ${taskGid} -> ${newStatus}`)
        return true
      } else {
        console.error(`ℹ️ Estado de tarea sin cambios: ${taskGid} (${task.status})`)
        return false
      }
    } catch (error) {
      console.error('Error al actualizar estado de tarea:', error)
      return false
    }
  }

  /**
   * Crea una clave única para identificar un evento
   * @param taskGid GID de la tarea
   * @param action Acción realizada
   * @param change Cambio específico
   * @param change.field Campo del cambio (por ejemplo, 'completed')
   * @param eventDate Fecha del evento
   * @param change.action Acción del cambio (por ejemplo, 'changed')
   * @returns string Clave única del evento
   */
  private createEventKey(
    taskGid: string,
    action: string,
    change?: { field: string; action: string },
    eventDate?: DateTime
  ): string {
    const changeField = change?.field || 'unknown'
    const changeAction = change?.action || 'unknown'
    const timestamp = eventDate?.toISO() || DateTime.now().toISO()

    return `${taskGid}:${action}:${changeField}:${changeAction}:${timestamp}`
  }

  /**
   * Verifica si un evento ya fue procesado
   * @param taskGid GID de la tarea
   * @param eventKey Clave del evento
   * @returns boolean true si ya fue procesado
   */
  private isEventProcessed(taskGid: string, eventKey: string): boolean {
    const taskEvents = this.processedEvents.get(taskGid)
    return taskEvents ? taskEvents.has(eventKey) : false
  }

  /**
   * Marca un evento como procesado
   * @param taskGid GID de la tarea
   * @param eventKey Clave del evento
   */
  private markEventAsProcessed(taskGid: string, eventKey: string): void {
    if (!this.processedEvents.has(taskGid)) {
      this.processedEvents.set(taskGid, new Set())
    }
    this.processedEvents.get(taskGid)!.add(eventKey)

    // Limpiar eventos antiguos (más de 1 hora)
    setTimeout(() => {
      const taskEvents = this.processedEvents.get(taskGid)
      if (taskEvents) {
        taskEvents.delete(eventKey)
        if (taskEvents.size === 0) {
          this.processedEvents.delete(taskGid)
        }
      }
    }, 3600000) // 1 hora
  }

  /**
   * Determina el nuevo estado basado en la acción y el cambio
   * @param action Acción realizada
   * @param change Cambio específico
   * @param change.field Campo del cambio (por ejemplo, 'completed')
   * @param currentStatus Estado actual
   * @param change.action Acción del cambio (por ejemplo, 'changed')
   * @param resourceSubtype Subtipo de recurso del evento de Asana (opcional)
   * @returns string Nuevo estado
   */
  private determineNewStatus(
    action: string,
    change?: { field: string; action: string },
    currentStatus: string = 'in_progress',
    resourceSubtype?: string // <-- nuevo parámetro opcional
  ): string {
    // Si la acción es 'changed' y el campo es 'completed'
    if (action === 'changed' && change?.field === 'completed') {
      return change.action === 'changed' ? 'done' : 'in_progress'
    }

    // Si la acción es 'changed' y el campo es 'completed_at'
    if (action === 'changed' && change?.field === 'completed_at') {
      return change.action === 'changed' ? 'done' : 'in_progress'
    }

    // Si se agregó una story de "marked_complete"
    if (action === 'added' && change?.field === 'story' && change?.action === 'marked_complete') {
      return 'done'
    }

    // Si se agregó una story de "marked_incomplete"
    if (
      (action === 'added' && resourceSubtype === 'marked_incomplete') ||
      (action === 'added' && change?.field === 'story' && change?.action === 'marked_incomplete')
    ) {
      return 'in_progress'
    }

    // Para otras acciones, mantener el estado actual
    return currentStatus
  }

  /**
   * Limpia el cache de eventos procesados
   */
  clearProcessedEvents(): void {
    this.processedEvents.clear()
  }

  /**
   * Obtiene estadísticas del cache de eventos
   * @returns object Estadísticas del cache
   */
  getCacheStats(): { totalTasks: number; totalEvents: number } {
    let totalEvents = 0
    this.processedEvents.forEach((events) => {
      totalEvents += events.size
    })

    return {
      totalTasks: this.processedEvents.size,
      totalEvents
    }
  }
}
