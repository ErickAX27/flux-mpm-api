import { HttpContext } from '@adonisjs/core/http'
import { AsanaTeamService } from '../services/asana-team.service.js'
import { AsanaTokenService } from '../services/asana-token.service.js'
import { AsanaTokenRepository } from '../repositories/asana-token.repository.js'
import AsanaWorkspace from '#models/asana_workspace'
import axios from 'axios'

/**
 * Controlador para obtener equipos de Asana
 */
export default class GetTeamsController {
  private readonly asanaTeamService: AsanaTeamService
  private readonly asanaTokenService: AsanaTokenService

  /**
   * Constructor del controlador de teams de Asana
   */
  constructor() {
    this.asanaTeamService = new AsanaTeamService()
    this.asanaTokenService = new AsanaTokenService(new AsanaTokenRepository())
  }

  /**
   * Maneja la solicitud para obtener los teams de un workspace de Asana
   * @param {HttpContext} httpContext - Contexto HTTP
   */
  async handle(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const workspaceId = httpContext.request.param('workspaceId')

      if (!workspaceId) {
        httpContext.response.badRequest({ error: 'workspaceId es requerido' })
        return
      }

      // Primero obtenemos el workspace desde la base de datos
      const workspace = await AsanaWorkspace.find(workspaceId)
      if (!workspace) {
        httpContext.response.notFound({
          error: 'Workspace no encontrado',
          workspaceId,
          suggestion: 'Verifica que el ID del workspace sea correcto'
        })
        return
      }

      // Verificamos que el workspace pertenezca al usuario
      if (workspace.userId !== user.id) {
        httpContext.response.forbidden({
          error: 'No tienes permisos para acceder a este workspace',
          workspaceId,
          suggestion: 'Verifica que el workspace te pertenezca'
        })
        return
      }

      const accessToken = await this.asanaTokenService.getValidToken(user.id)

      try {
        // Primero verificamos si el workspace es una organización
        const isOrganization = await this.asanaTeamService.isWorkspaceOrganization(
          accessToken,
          workspace.workspaceGid
        )

        if (!isOrganization) {
          httpContext.response.badRequest({
            error:
              'El workspace especificado no es una organización de Asana. Los equipos solo están disponibles en organizaciones, no en workspaces personales.',
            workspaceId,
            workspaceGid: workspace.workspaceGid,
            workspaceName: workspace.name,
            isOrganization: false,
            suggestion:
              'Verifica que estés usando el GID de una organización y no de un workspace personal.'
          })
          return
        }

        // Si es una organización, intentamos obtener los equipos
        const teams = await this.asanaTeamService.getWorkspaceTeams(
          accessToken,
          workspace.workspaceGid
        )
        httpContext.response.ok({
          teams,
          workspaceId,
          workspaceGid: workspace.workspaceGid,
          workspaceName: workspace.name,
          isOrganization: true,
          totalTeams: teams.length
        })
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 403) {
          httpContext.response.forbidden({
            error: 'No tienes permisos para acceder a los equipos de esta organización.',
            workspaceId,
            workspaceGid: workspace.workspaceGid,
            workspaceName: workspace.name,
            isOrganization: true,
            suggestion:
              'Verifica que tu usuario tenga permisos de administrador o miembro con acceso a equipos en Asana.'
          })
        } else if (axios.isAxiosError(error) && error.response?.status === 404) {
          httpContext.response.notFound({
            error: 'No se encontró la organización especificada.',
            workspaceId,
            workspaceGid: workspace.workspaceGid,
            suggestion: 'Verifica que el GID del workspace sea correcto y que tengas acceso a él.'
          })
        } else {
          httpContext.response.badRequest({
            error: error.message,
            workspaceId,
            workspaceGid: workspace.workspaceGid,
            workspaceName: workspace.name,
            isOrganization: true
          })
        }
      }
    } catch (error) {
      httpContext.response.badRequest({
        error: error.message,
        suggestion:
          'Verifica que el token de Asana sea válido y que tengas acceso al workspace especificado.'
      })
    }
  }
}
