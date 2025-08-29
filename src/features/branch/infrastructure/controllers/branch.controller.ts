import { HttpContext } from '@adonisjs/core/http'
import { CreateBranchUseCase } from '../../application/create/create-branch.use-case.js'
import { BranchRepository } from '../repositories/branch.repository.js'
import { GitlabTokenRepository } from '../../../gitlab/infrastructure/repositories/gitlab-token.repository.js'
import { RepositoryRepository } from '../../../repository/infrastructure/repositories/repository.repository.js'
import {
  CreateBranchRequest,
  UpdateBranchRequest
} from '../../domain/interfaces/branch.interface.js'
import { errors } from '@vinejs/vine'

/**
 * Controlador para ramas
 * Maneja las solicitudes HTTP relacionadas con ramas
 */
export default class BranchController {
  private readonly branchRepository: BranchRepository
  private readonly gitlabTokenRepository: GitlabTokenRepository
  private readonly repositoryRepository: RepositoryRepository
  private readonly createBranchUseCase: CreateBranchUseCase

  /**
   * Constructor del controlador
   * Inicializa los repositorios y casos de uso
   */
  constructor() {
    this.branchRepository = new BranchRepository()
    this.gitlabTokenRepository = new GitlabTokenRepository()
    this.repositoryRepository = new RepositoryRepository(this.gitlabTokenRepository)
    this.createBranchUseCase = new CreateBranchUseCase(
      this.branchRepository,
      this.gitlabTokenRepository,
      this.repositoryRepository
    )
  }

  /**
   * Maneja la solicitud de creación de una rama
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/branches:
   *   post:
   *     tags:
   *       - Branches
   *     summary: Crear una nueva rama
   *     description: Crea una nueva rama. Si no se proporciona nombre, usa el código de la tarea.
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - repositoryId
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nombre de la rama (opcional, usa el código de la tarea si no se proporciona)
   *                 example: "feature/nueva-funcionalidad"
   *               isDefault:
   *                 type: boolean
   *                 description: Si es la rama por defecto
   *                 default: false
   *                 example: false
   *               isProtected:
   *                 type: boolean
   *                 description: Si la rama está protegida
   *                 default: false
   *                 example: false
   *               repositoryId:
   *                 type: number
   *                 description: ID del repositorio
   *                 example: 1
   *               taskId:
   *                 type: number
   *                 nullable: true
   *                 description: ID de la tarea (opcional, null para ramas no asociadas a tareas)
   *                 example: 1
   *               baseBranchId:
   *                 type: number
   *                 description: ID de la rama base (opcional, usa 'main' por defecto)
   *                 example: 1
   *     responses:
   *       201:
   *         description: Rama creada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Branch'
   */
  async create(httpContext: HttpContext): Promise<void> {
    try {
      const user = await httpContext.auth.use('api').authenticate()
      const data = httpContext.request.all()

      if (!data.repositoryId) {
        httpContext.response.badRequest({
          error: 'El repositoryId es requerido'
        })
        return
      }

      const branchData: CreateBranchRequest = {
        name: data.name,
        isDefault: data.isDefault || false,
        isProtected: data.isProtected || false,
        repositoryId: data.repositoryId,
        taskId: data.taskId || null,
        baseBranchId: data.baseBranchId
      }

      const branch = await this.createBranchUseCase.execute(branchData, user.id)
      httpContext.response.created(branch)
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
   * Maneja la solicitud de obtención de todas las ramas
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/branches:
   *   get:
   *     tags:
   *       - Branches
   *     summary: Obtener todas las ramas
   *     description: Obtiene todas las ramas con filtros opcionales
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: repositoryId
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *       - in: query
   *         name: taskId
   *         schema:
   *           type: number
   *         description: ID de la tarea
   *         example: 1
   *     responses:
   *       200:
   *         description: Ramas obtenidas exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Branch'
   */
  async index(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const repositoryId = httpContext.request.input('repositoryId')
      const taskId = httpContext.request.input('taskId')

      const filters: { repositoryId?: number; taskId?: number } = {}
      if (repositoryId) filters.repositoryId = Number(repositoryId)
      if (taskId) filters.taskId = Number(taskId)

      const branches = await this.branchRepository.findAll(filters)
      httpContext.response.ok(branches)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de obtención de una rama por ID
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/branches/{id}:
   *   get:
   *     tags:
   *       - Branches
   *     summary: Obtener una rama por ID
   *     description: Obtiene una rama específica por su ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la rama
   *         example: 1
   *     responses:
   *       200:
   *         description: Rama obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Branch'
   */
  async show(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID de la rama es requerido'
        })
        return
      }

      const branch = await this.branchRepository.findById(Number(id))
      if (!branch) {
        httpContext.response.notFound({
          error: 'Rama no encontrada'
        })
        return
      }

      httpContext.response.ok(branch)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de actualización de una rama
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/branches/{id}:
   *   put:
   *     tags:
   *       - Branches
   *     summary: Actualizar una rama
   *     description: Actualiza una rama existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la rama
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
   *                 description: Nuevo nombre de la rama
   *                 example: "feature/nueva-funcionalidad-actualizada"
   *               isDefault:
   *                 type: boolean
   *                 description: Si es la rama por defecto
   *                 example: false
   *               isProtected:
   *                 type: boolean
   *                 description: Si la rama está protegida
   *                 example: true
   *     responses:
   *       200:
   *         description: Rama actualizada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Branch'
   */
  async update(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')
      const data = httpContext.request.all()

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID de la rama es requerido'
        })
        return
      }

      const updateData: UpdateBranchRequest = {}
      if (data.name !== undefined) updateData.name = data.name
      if (data.isDefault !== undefined) updateData.isDefault = data.isDefault
      if (data.isProtected !== undefined) updateData.isProtected = data.isProtected

      if (Object.keys(updateData).length === 0) {
        httpContext.response.badRequest({
          error: 'Al menos un campo debe ser proporcionado para actualizar'
        })
        return
      }

      const branch = await this.branchRepository.update(Number(id), updateData)
      httpContext.response.ok(branch)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de eliminación de una rama
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/branches/{id}:
   *   delete:
   *     tags:
   *       - Branches
   *     summary: Eliminar una rama
   *     description: Elimina una rama existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: number
   *         description: ID de la rama
   *         example: 1
   *     responses:
   *       200:
   *         description: Rama eliminada exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *                   example: "Rama eliminada exitosamente"
   */
  async destroy(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const id = httpContext.request.param('id')

      if (!id) {
        httpContext.response.badRequest({
          error: 'El ID de la rama es requerido'
        })
        return
      }

      await this.branchRepository.delete(Number(id))
      httpContext.response.ok({
        message: 'Rama eliminada exitosamente'
      })
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }

  /**
   * Maneja la solicitud de obtener la rama por defecto de un repositorio
   * @param {HttpContext} httpContext - Contexto HTTP
   * @returns {Promise<void>}
   * @swagger
   * /api/v1/branches/repository/{repositoryId}/default:
   *   get:
   *     tags:
   *       - Branches
   *     summary: Obtener rama por defecto de un repositorio
   *     description: Obtiene la rama por defecto de un repositorio específico
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: repositoryId
   *         required: true
   *         schema:
   *           type: number
   *         description: ID del repositorio
   *         example: 1
   *     responses:
   *       200:
   *         description: Rama por defecto obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Branch'
   */
  async getDefaultBranch(httpContext: HttpContext): Promise<void> {
    try {
      await httpContext.auth.use('api').authenticate()
      const repositoryId = httpContext.request.param('repositoryId')

      if (!repositoryId) {
        httpContext.response.badRequest({
          error: 'El ID del repositorio es requerido'
        })
        return
      }

      const branch = await this.branchRepository.findDefaultBranch(Number(repositoryId))
      if (!branch) {
        httpContext.response.notFound({
          error: 'No se encontró una rama por defecto para este repositorio'
        })
        return
      }

      httpContext.response.ok(branch)
    } catch (error) {
      httpContext.response.badRequest({ error: error.message })
    }
  }
}
