import { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import { CreateRepositoryUseCase } from '../../application/create/create-repository.use-case.js'
import { DispatchProjectUseCase } from '../../application/dispatch/dispatch-project.use-case.js'
import { SyncBranchesUseCase } from '../../application/sync-branches/sync-branches.use-case.js'
import { RepositoryRepository } from '../repositories/repository.repository.js'
import { GitlabTokenRepository } from '../../../gitlab/infrastructure/repositories/gitlab-token.repository.js'
import { GitlabGroupRepository } from '../../../groups/infrastructure/repositories/gitlab-group.repository.js'
import { GitlabTokenManagerService } from '../../../gitlab/domain/services/gitlab-token-manager.service.js'
import { BranchRepository } from '../../../branch/infrastructure/repositories/branch.repository.js'
import {
  CreateRepositoryRequest,
  DispatchProjectRequest,
  AddDeveloperRequest,
  RemoveDeveloperRequest
} from '../../domain/interfaces/repository.interface.js'
import { errors } from '@vinejs/vine'

/**
 * Controlador principal para repositorios
 * Maneja las solicitudes HTTP relacionadas con repositorios
 */
export default class RepositoryController {
  private readonly repositoryRepository: RepositoryRepository
  private readonly gitlabTokenRepository: GitlabTokenRepository
  private readonly gitlabGroupRepository: GitlabGroupRepository
  private readonly branchRepository: BranchRepository
  private readonly createRepositoryUseCase: CreateRepositoryUseCase
  private readonly dispatchProjectUseCase: DispatchProjectUseCase
  private readonly syncBranchesUseCase: SyncBranchesUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y casos de uso
   */
  constructor() {
    this.gitlabTokenRepository = new GitlabTokenRepository()
    this.gitlabGroupRepository = new GitlabGroupRepository()
    this.branchRepository = new BranchRepository()
    this.repositoryRepository = new RepositoryRepository(this.gitlabTokenRepository)

    // Crear el servicio de gestión de tokens (ya no necesita authService)
    const gitlabTokenManager = new GitlabTokenManagerService(this.gitlabTokenRepository)

    this.createRepositoryUseCase = new CreateRepositoryUseCase(
      this.repositoryRepository,
      this.gitlabTokenRepository,
      this.gitlabGroupRepository
    )
    this.dispatchProjectUseCase = new DispatchProjectUseCase(
      this.gitlabGroupRepository,
      gitlabTokenManager
    )
    this.syncBranchesUseCase = new SyncBranchesUseCase(
      this.repositoryRepository,
      this.branchRepository,
      this.gitlabTokenRepository
    )
  }

  /**
   * Maneja la solicitud de creación de un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories:
   *   post:
   *     tags:
   *       - Repositories
   *     summary: Crear un nuevo repositorio
   *     description: Crea un nuevo repositorio. Si no se proporciona gitlabId, se crea automáticamente en GitLab.
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - projectId
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nombre del repositorio
   *                 example: "mi-repositorio"
   *               gitlabId:
   *                 type: number
   *                 description: ID del repositorio en GitLab (opcional)
   *                 example: 12345
   *               url:
   *                 type: string
   *                 description: URL del repositorio (opcional)
   *                 example: "https://gitlab.com/grupo/mi-repositorio.git"
   *               description:
   *                 type: string
   *                 description: Descripción del repositorio
   *                 example: "Repositorio para el proyecto de desarrollo"
   *               projectId:
   *                 type: number
   *                 description: ID del proyecto
   *                 example: 1
   *               groupId:
   *                 type: number
   *                 description: ID del grupo (opcional, usa el grupo preferido del proyecto si no se especifica)
   *                 example: 1
   *     responses:
   *       201:
   *         description: Repositorio creado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Repository'
   */
  async create(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const data = httpContext.request.all()

      if (!data.name || !data.projectId) {
        httpContext.response.badRequest({
          error: 'El nombre y projectId son requeridos'
        })
        return
      }

      const repositoryData: CreateRepositoryRequest = {
        name: data.name,
        gitlabId: data.gitlabId || null,
        url: data.url,
        description: data.description,
        projectId: data.projectId,
        groupId: data.groupId
      }

      const repository = await this.createRepositoryUseCase.execute(repositoryData, user.id)
      httpContext.response.created(repository)
    } catch (error) {
      if (error instanceof errors.E_VALIDATION_ERROR) {
        httpContext.response.status(422).send({
          status: 422,
          code: 'VALIDATION_ERROR',
          message: 'Entidad no procesable',
          errors: error.messages
        })
      } else {
        httpContext.response.badRequest({ error: error.message })
      }
    }
  }

  /**
   * Maneja la solicitud de despacho de un proyecto
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/dispatch:
   *   post:
   *     tags:
   *       - Repositories
   *     summary: Despachar un proyecto
   *     description: Crea un subgrupo exclusivo para el proyecto en GitLab
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - projectId
   *               - groupId
   *             properties:
   *               projectId:
   *                 type: number
   *                 description: ID del proyecto
   *                 example: 1
   *               groupId:
   *                 type: number
   *                 description: ID del grupo padre
   *                 example: 1
   *     responses:
   *       201:
   *         description: Proyecto despachado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 groupId:
   *                   type: number
   *                   example: 2
   *                 gitlabGroupId:
   *                   type: number
   *                   example: 12345
   */
  async dispatch(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const data = httpContext.request.all()

      if (!data.projectId || !data.groupId) {
        httpContext.response.badRequest({
          error: 'El projectId y groupId son requeridos'
        })
        return
      }

      const dispatchData: DispatchProjectRequest = {
        projectId: data.projectId,
        groupId: data.groupId
      }

      const result = await this.dispatchProjectUseCase.execute(dispatchData, user.id)
      httpContext.response.created(result)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de obtención de todos los repositorios
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories:
   *   get:
   *     tags:
   *       - Repositories
   *     summary: Obtener todos los repositorios
   *     description: Obtiene todos los repositorios con filtros opcionales
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: projectId
   *         schema:
   *           type: number
   *         description: ID del proyecto
   *         example: 1
   *       - in: query
   *         name: groupId
   *         schema:
   *           type: number
   *         description: ID del grupo
   *         example: 1
   *     responses:
   *       200:
   *         description: Repositorios obtenidos exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Repository'
   */
  async index(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const projectId = httpContext.request.input('projectId')
      const groupId = httpContext.request.input('groupId')

      const filters: { projectId?: number; groupId?: number } = {}
      if (projectId) filters.projectId = Number(projectId)
      if (groupId) filters.groupId = Number(groupId)

      const repositories = await this.repositoryRepository.findAll(filters)
      httpContext.response.ok(repositories)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de obtención de un repositorio por ID
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/{id}:
   *   get:
   *     tags:
   *       - Repositories
   *     summary: Obtener un repositorio por ID
   *     description: Obtiene un repositorio específico por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *     responses:
   *       200:
   *         description: Repositorio obtenido exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Repository'
   */
  async show(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio es requerido'
        })
        return
      }

      const repository = await this.repositoryRepository.findById(Number(id))
      if (!repository) {
        httpContext.response.notFound({
          error: 'Repositorio no encontrado'
        })
        return
      }

      httpContext.response.ok(repository)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de actualización de un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/{id}:
   *   put:
   *     tags:
   *       - Repositories
   *     summary: Actualizar un repositorio
   *     description: Actualiza un repositorio existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nuevo nombre del repositorio
   *                 example: "mi-repositorio-actualizado"
   *               url:
   *                 type: string
   *                 description: Nueva URL del repositorio
   *                 example: "https://gitlab.com/grupo/mi-repositorio-actualizado.git"
   *               description:
   *                 type: string
   *                 description: Nueva descripción del repositorio
   *                 example: "Descripción actualizada del repositorio"
   *     responses:
   *       200:
   *         description: Repositorio actualizado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Repository'
   */
  async update(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')
      const data = httpContext.request.all()

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio es requerido'
        })
        return
      }

      const updateData: {
        name?: string
        url?: string
        description?: string | null
      } = {}
      if (data.name !== undefined) updateData.name = data.name
      if (data.url !== undefined) updateData.url = data.url
      if (data.description !== undefined) updateData.description = data.description

      if (Object.keys(updateData).length === 0) {
        httpContext.response.badRequest({
          error: 'Al menos un campo debe ser proporcionado para actualizar'
        })
        return
      }

      const repository = await this.repositoryRepository.update(Number(id), updateData)
      httpContext.response.ok(repository)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de eliminación de un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/{id}:
   *   delete:
   *     tags:
   *       - Repositories
   *     summary: Eliminar un repositorio
   *     description: Elimina un repositorio existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *     responses:
   *       200:
   *         description: Repositorio eliminado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Repositorio eliminado exitosamente"
   */
  async destroy(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio es requerido'
        })
        return
      }

      await this.repositoryRepository.delete(Number(id))
      httpContext.response.ok({
        message: 'Repositorio eliminado exitosamente'
      })
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de agregar un desarrollador a un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/{id}/developers:
   *   post:
   *     tags:
   *       - Repositories
   *     summary: Agregar desarrollador a repositorio
   *     description: Agrega un desarrollador como colaborador de un repositorio
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - developerId
   *             properties:
   *               developerId:
   *                 type: number
   *                 description: ID del desarrollador
   *                 example: 1
   *               role:
   *                 type: string
   *                 description: Rol del desarrollador en el repositorio
   *                 enum: [guest, planner, reporter, developer, maintainer, owner]
   *                 example: "developer"
   *               expirationDate:
   *                 type: string
   *                 format: date-time
   *                 description: Fecha de expiración del acceso (opcional)
   *                 example: "2024-12-31T23:59:59.000Z"
   *     responses:
   *       200:
   *         description: Desarrollador agregado exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Desarrollador agregado exitosamente"
   */
  async addDeveloper(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const repositoryId = httpContext.request.param('id')
      const data = httpContext.request.all()

      if (!repositoryId || !data.developerId) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio y developerId son requeridos'
        })
        return
      }

      // Validar rol si se proporciona
      const validRoles = ['guest', 'planner', 'reporter', 'developer', 'maintainer', 'owner']
      if (data.role && !validRoles.includes(data.role)) {
        httpContext.response.badRequest({
          error: `Rol inválido. Roles válidos: ${validRoles.join(', ')}`
        })
        return
      }

      // Parsear fecha de expiración si se proporciona
      let expirationDate: DateTime | null = null
      if (data.expirationDate) {
        try {
          // Aceptar formato YYYY-MM-DD
          const dateString = data.expirationDate
          if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
            // Formato YYYY-MM-DD, agregar tiempo al final del día
            expirationDate = DateTime.fromISO(`${dateString}T23:59:59.000Z`)
          } else {
            // Intentar parsear como ISO completo
            expirationDate = DateTime.fromISO(dateString)
          }

          if (!expirationDate.isValid) {
            throw new Error('Fecha inválida')
          }
        } catch {
          httpContext.response.badRequest({
            error:
              'Formato de fecha de expiración inválido. Use YYYY-MM-DD (ej: 2025-08-09) o ISO 8601 completo'
          })
          return
        }
      }

      const request: AddDeveloperRequest = {
        repositoryId: Number(repositoryId),
        developerId: Number(data.developerId),
        role: data.role || null,
        expirationDate: expirationDate
      }

      await this.repositoryRepository.addDeveloper(request, user.id)
      httpContext.response.ok({
        message: 'Desarrollador agregado exitosamente'
      })
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de remover un desarrollador de un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/{id}/developers/{developerId}:
   *   delete:
   *     tags:
   *       - Repositories
   *     summary: Remover desarrollador de repositorio
   *     description: Remueve un desarrollador como colaborador de un repositorio
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *       - in: path
   *         name: developerId
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del desarrollador
   *         example: 1
   *     responses:
   *       200:
   *         description: Desarrollador removido exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Desarrollador removido exitosamente"
   */
  async removeDeveloper(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const repositoryId = httpContext.request.param('id')
      const developerId = httpContext.request.param('developerId')

      if (!repositoryId || !developerId) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio y developerId son requeridos'
        })
        return
      }

      const request: RemoveDeveloperRequest = {
        repositoryId: Number(repositoryId),
        developerId: Number(developerId)
      }

      await this.repositoryRepository.removeDeveloper(request, user.id)
      httpContext.response.ok({
        message: 'Desarrollador removido exitosamente'
      })
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de obtener desarrolladores de un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/{id}/developers:
   *   get:
   *     tags:
   *       - Repositories
   *     summary: Obtener desarrolladores de repositorio
   *     description: Obtiene todos los desarrolladores colaboradores de un repositorio
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *     responses:
   *       200:
   *         description: Desarrolladores obtenidos exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Developer'
   */
  async getDevelopers(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const repositoryId = httpContext.request.param('id')

      if (!repositoryId) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio es requerido'
        })
        return
      }

      const developers = await this.repositoryRepository.getRepositoryDevelopers(
        Number(repositoryId)
      )
      httpContext.response.ok(developers)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de sincronizar ramas de un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/repositories/{id}/sync-branches:
   *   post:
   *     tags:
   *       - Repositories
   *     summary: Sincronizar ramas de un repositorio
   *     description: Sincroniza las ramas de un repositorio con GitLab, creando las nuevas y actualizando las existentes
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *     responses:
   *       200:
   *         description: Ramas sincronizadas exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Ramas sincronizadas exitosamente"
   *                 data:
   *                   type: object
   *                   properties:
   *                     synced:
   *                       type: number
   *                       description: Número total de ramas sincronizadas
   *                       example: 5
   *                     created:
   *                       type: number
   *                       description: Número de ramas creadas
   *                       example: 3
   *                     updated:
   *                       type: number
   *                       description: Número de ramas actualizadas
   *                       example: 2
   *       400:
   *         description: Error en la solicitud
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                   example: "Repositorio no encontrado"
   */
  async syncBranches(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const repositoryId = httpContext.request.param('id')

      if (!repositoryId) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio es requerido'
        })
        return
      }

      const result = await this.syncBranchesUseCase.execute(Number(repositoryId), user.id)

      httpContext.response.ok({
        message: 'Ramas sincronizadas exitosamente',
        data: result
      })
    } catch (error) {
      console.error('Error al sincronizar ramas:', error)
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
