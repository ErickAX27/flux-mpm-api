/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import router from '@adonisjs/core/services/router'
const authController = (): Promise<typeof import('../app/controllers/auth_controller.js')> =>
  import('../app/controllers/auth_controller.js')
const createProjectController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/create-project.controller.js')
> => import('../src/features/projects/infrastructure/controllers/create-project.controller.js')
const readProjectController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/read-project.controller.js')
> => import('../src/features/projects/infrastructure/controllers/read-project.controller.js')
const updateProjectController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/update-project.controller.js')
> => import('../src/features/projects/infrastructure/controllers/update-project.controller.js')
const deleteProjectController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/delete-project.controller.js')
> => import('../src/features/projects/infrastructure/controllers/delete-project.controller.js')
import { middleware } from './kernel.js'
import { swaggerSpec } from '../config/swagger.js'

const createCategoryController = (): Promise<
  typeof import('../src/features/categories/infrastructure/controllers/create-category.controller.js')
> => import('../src/features/categories/infrastructure/controllers/create-category.controller.js')
const readCategoryController = (): Promise<
  typeof import('../src/features/categories/infrastructure/controllers/read-category.controller.js')
> => import('../src/features/categories/infrastructure/controllers/read-category.controller.js')
const updateCategoryController = (): Promise<
  typeof import('../src/features/categories/infrastructure/controllers/update-category.controller.js')
> => import('../src/features/categories/infrastructure/controllers/update-category.controller.js')
const deleteCategoryController = (): Promise<
  typeof import('../src/features/categories/infrastructure/controllers/delete-category.controller.js')
> => import('../src/features/categories/infrastructure/controllers/delete-category.controller.js')

const createDeveloperController = (): Promise<
  typeof import('../src/features/developers/infrastructure/controllers/create-developer.controller.js')
> => import('../src/features/developers/infrastructure/controllers/create-developer.controller.js')
const readDeveloperController = (): Promise<
  typeof import('../src/features/developers/infrastructure/controllers/read-developer.controller.js')
> => import('../src/features/developers/infrastructure/controllers/read-developer.controller.js')
const updateDeveloperController = (): Promise<
  typeof import('../src/features/developers/infrastructure/controllers/update-developer.controller.js')
> => import('../src/features/developers/infrastructure/controllers/update-developer.controller.js')
const deleteDeveloperController = (): Promise<
  typeof import('../src/features/developers/infrastructure/controllers/delete-developer.controller.js')
> => import('../src/features/developers/infrastructure/controllers/delete-developer.controller.js')

const createObjectiveController = (): Promise<
  typeof import('../src/features/objectives/infrastructure/controllers/create-objective.controller.js')
> => import('../src/features/objectives/infrastructure/controllers/create-objective.controller.js')
const readObjectiveController = (): Promise<
  typeof import('../src/features/objectives/infrastructure/controllers/read-objective.controller.js')
> => import('../src/features/objectives/infrastructure/controllers/read-objective.controller.js')
const updateObjectiveController = (): Promise<
  typeof import('../src/features/objectives/infrastructure/controllers/update-objective.controller.js')
> => import('../src/features/objectives/infrastructure/controllers/update-objective.controller.js')
const deleteObjectiveController = (): Promise<
  typeof import('../src/features/objectives/infrastructure/controllers/delete-objective.controller.js')
> => import('../src/features/objectives/infrastructure/controllers/delete-objective.controller.js')

const createPersonController = (): Promise<
  typeof import('../src/features/people/infrastructure/controllers/create-person.controller.js')
> => import('../src/features/people/infrastructure/controllers/create-person.controller.js')
const readPersonController = (): Promise<
  typeof import('../src/features/people/infrastructure/controllers/read-person.controller.js')
> => import('../src/features/people/infrastructure/controllers/read-person.controller.js')
const updatePersonController = (): Promise<
  typeof import('../src/features/people/infrastructure/controllers/update-person.controller.js')
> => import('../src/features/people/infrastructure/controllers/update-person.controller.js')
const deletePersonController = (): Promise<
  typeof import('../src/features/people/infrastructure/controllers/delete-person.controller.js')
> => import('../src/features/people/infrastructure/controllers/delete-person.controller.js')

const developmentCategories = (): Promise<
  typeof import('../app/controllers/development_categories_controller.js')
> => import('../app/controllers/development_categories_controller.js')

// Rutas de Asana (OAuth)
const asanaLoginController = (): Promise<
  typeof import('../src/features/asana/infrastructure/controllers/asana-login.controller.js')
> => import('../src/features/asana/infrastructure/controllers/asana-login.controller.js')

router.get('/api-docs', middleware.swagger)
router.get('/api-docs.json', () => {
  return swaggerSpec
})

// Rutas de autenticación
router.get('api/v1/auth/me', [authController, 'getCurrentUser']).use(middleware.auth())
router.delete('api/v1/auth/logout', [authController, 'logout']).use(middleware.auth())
router.post('api/v1/auth/login', [authController, 'login'])

// Rutas de recuperación de contraseña
router.post('api/v1/auth/pass-recovery', [authController, 'requestPasswordRecovery'])
router
  .post('api/v1/auth/update-password', [authController, 'updatePassword'])
  .use(middleware.auth())
router.get('reset-password', async ({ response }) => {
  return response.download('start/views/reset-password.edge')
})

// Rutas de proyectos
router
  .group(() => {
    router.get('/', [readProjectController, 'index'])
    router.get('/:id', [readProjectController, 'show'])
    router.post('/', [createProjectController, 'handle'])
    router.put('/:id', [updateProjectController, 'handle'])
    router.delete('/:id', [deleteProjectController, 'handle'])
  })
  .prefix('api/v1/projects')
  .use(middleware.auth())

// Rutas de categorías
router
  .group(() => {
    router.get('/', [readCategoryController, 'index'])
    router.get('/:id', [readCategoryController, 'show'])
    router.post('/', [createCategoryController, 'handle'])
    router.put('/:id', [updateCategoryController, 'handle'])
    router.delete('/:id', [deleteCategoryController, 'handle'])
  })
  .prefix('api/v1/categories')
  .use(middleware.auth())

// Rutas de desarrolladores
router
  .group(() => {
    router.get('/', [readDeveloperController, 'index'])
    router.get('/:id', [readDeveloperController, 'show'])
    router.post('/', [createDeveloperController, 'handle'])
    router.put('/:id', [updateDeveloperController, 'handle'])
    router.delete('/:id', [deleteDeveloperController, 'handle'])
  })
  .prefix('api/v1/developers')
  .use(middleware.auth())

// Rutas de objetivos
router
  .group(() => {
    router.get('/', [readObjectiveController, 'index'])
    router.get('/:id', [readObjectiveController, 'show'])
    router.post('/', [createObjectiveController, 'handle'])
    router.put('/:id', [updateObjectiveController, 'handle'])
    router.delete('/:id', [deleteObjectiveController, 'handle'])
  })
  .prefix('api/v1/objectives')
  .use(middleware.auth())

// Rutas de personas
router
  .group(() => {
    router.get('/', [readPersonController, 'index'])
    router.get('/:id', [readPersonController, 'show'])
    router.post('/', [createPersonController, 'handle'])
    router.put('/:id', [updatePersonController, 'handle'])
    router.delete('/:id', [deletePersonController, 'handle'])
  })
  .prefix('api/v1/people')
  .use(middleware.auth())

router.get('api/v1/development-categories', [developmentCategories, 'show'])

router.get('api/v1/asana/auth/:userId', [asanaLoginController, 'redirect'])
router.get('api/v1/asana/callback', [asanaLoginController, 'callback'])

router.get('/', async (): Promise<{ hola: string }> => {
  return {
    hola: 'supernova'
  }
})
