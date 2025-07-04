import type { AsanaTokenServiceInterface } from '../../domain/interfaces/asana-token-service.interface.js'
import type { AsanaWebhookServiceInterface } from '../../domain/interfaces/asana-webhook-service.interface.js'

/**
 * Caso de uso para crear webhooks de Asana
 * Maneja la lógica de negocio para crear webhooks en proyectos específicos de Asana
 */
export class CreateWebhookUseCase {
  private readonly asanaTokenService: AsanaTokenServiceInterface
  private readonly asanaWebhookService: AsanaWebhookServiceInterface

  /**
   * Constructor del caso de uso
   * @param {AsanaTokenServiceInterface} asanaTokenService - Servicio para manejar tokens de Asana
   * @param {AsanaWebhookServiceInterface} asanaWebhookService - Servicio para manejar webhooks de Asana
   */
  constructor(
    asanaTokenService: AsanaTokenServiceInterface,
    asanaWebhookService: AsanaWebhookServiceInterface
  ) {
    this.asanaTokenService = asanaTokenService
    this.asanaWebhookService = asanaWebhookService
  }

  /**
   * Crea un webhook en Asana para un proyecto específico
   * @param {number} userId - ID del usuario autenticado (para obtener el token de Asana)
   * @param {string} projectGid - GID del proyecto en Asana
   * @param {string} webhookUrl - URL donde se enviarán las notificaciones del webhook
   * @returns {Promise<{gid: string, resource: string, target: string, active: boolean, created_at: string}>} Información del webhook creado
   * @throws {Error} Si el token de Asana está expirado o no existe
   */
  async execute(
    userId: number,
    projectGid: string,
    webhookUrl: string
  ): Promise<{
    gid: string
    resource: string
    target: string
    active: boolean
    created_at: string
  }> {
    // Obtener un token válido (se refresca automáticamente si es necesario)
    const accessToken = await this.asanaTokenService.getValidToken(userId)

    // Crear webhook en Asana para el proyecto específico
    return await this.asanaWebhookService.createWebhook(accessToken, projectGid, webhookUrl)
  }
}
