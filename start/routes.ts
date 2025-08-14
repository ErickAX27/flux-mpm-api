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
const updateAutoSyncController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/update-auto-sync.controller.js')
> => import('../src/features/projects/infrastructure/controllers/update-auto-sync.controller.js')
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
const asanaSyncController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/asana-sync.controller.js')
> => import('../src/features/projects/infrastructure/controllers/asana-sync.controller.js')
import { middleware } from './kernel.js'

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

const createWorkspaceController = (): Promise<
  typeof import('../src/features/workspaces/infrastructure/controllers/create-workspace.controller.js')
> => import('../src/features/workspaces/infrastructure/controllers/create-workspace.controller.js')
const readWorkspaceController = (): Promise<
  typeof import('../src/features/workspaces/infrastructure/controllers/read-workspace.controller.js')
> => import('../src/features/workspaces/infrastructure/controllers/read-workspace.controller.js')
const deleteWorkspaceController = (): Promise<
  typeof import('../src/features/workspaces/infrastructure/controllers/delete-workspace.controller.js')
> => import('../src/features/workspaces/infrastructure/controllers/delete-workspace.controller.js')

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

const asanaWorkspaceUsersController = (): Promise<
  typeof import('../src/features/developers/infrastructure/controllers/asana-workspace-users.controller.js')
> =>
  import(
    '../src/features/developers/infrastructure/controllers/asana-workspace-users.controller.js'
  )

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
const asanaSyncObjectiveController = (): Promise<
  typeof import('../src/features/objectives/infrastructure/controllers/asana-sync-objective.controller.js')
> =>
  import('../src/features/objectives/infrastructure/controllers/asana-sync-objective.controller.js')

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

const getAsanaWorkspacesController = (): Promise<
  typeof import('../src/features/asana/infrastructure/controllers/get-workspaces.controller.js')
> => import('../src/features/asana/infrastructure/controllers/get-workspaces.controller.js')

const getAsanaProjectsController = (): Promise<
  typeof import('../src/features/asana/infrastructure/controllers/get-projects.controller.js')
> => import('../src/features/asana/infrastructure/controllers/get-projects.controller.js')

// Rutas de Webhooks de Asana
const createWebhookController = (): Promise<
  typeof import('../src/features/asana/infrastructure/controllers/create-webhook.controller.js')
> => import('../src/features/asana/infrastructure/controllers/create-webhook.controller.js')

const webhookListenerController = (): Promise<
  typeof import('../src/features/asana/infrastructure/controllers/webhook-listener.controller.js')
> => import('../src/features/asana/infrastructure/controllers/webhook-listener.controller.js')

const getAsanaLogsController = (): Promise<
  typeof import('../src/features/asana/infrastructure/controllers/get-asana-logs.controller.js')
> => import('../src/features/asana/infrastructure/controllers/get-asana-logs.controller.js')

const createTaskController = (): Promise<
  typeof import('../src/features/tasks/infrastructure/controllers/create-task.controller.js')
> => import('../src/features/tasks/infrastructure/controllers/create-task.controller.js')
const readTaskController = (): Promise<
  typeof import('../src/features/tasks/infrastructure/controllers/read-task.controller.js')
> => import('../src/features/tasks/infrastructure/controllers/read-task.controller.js')
const updateTaskController = (): Promise<
  typeof import('../src/features/tasks/infrastructure/controllers/update-task.controller.js')
> => import('../src/features/tasks/infrastructure/controllers/update-task.controller.js')
const deleteTaskController = (): Promise<
  typeof import('../src/features/tasks/infrastructure/controllers/delete-task.controller.js')
> => import('../src/features/tasks/infrastructure/controllers/delete-task.controller.js')

const asanaSyncTaskController = (): Promise<
  typeof import('../src/features/tasks/infrastructure/controllers/asana-sync-task.controller.js')
> => import('../src/features/tasks/infrastructure/controllers/asana-sync-task.controller.js')

const getAsanaTeamsController = (): Promise<
  typeof import('../src/features/asana/infrastructure/controllers/get-teams.controller.js')
> => import('../src/features/asana/infrastructure/controllers/get-teams.controller.js')

const actualMinutesController = (): Promise<
  typeof import('../src/features/tasks/infrastructure/controllers/actual-minutes.controller.js')
> => import('../src/features/tasks/infrastructure/controllers/actual-minutes.controller.js')

const inviteUserController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/invite-user.controller.js')
> => import('../src/features/user/infrastructure/controllers/invite-user.controller.js')

const registerUserController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/register-user.controller.js')
> => import('../src/features/user/infrastructure/controllers/register-user.controller.js')

const updateUserController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/update-user.controller.js')
> => import('../src/features/user/infrastructure/controllers/update-user.controller.js')

const updateEmailController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/update-email.controller.js')
> => import('../src/features/user/infrastructure/controllers/update-email.controller.js')

const toggleActiveUserController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/toggle-active-user.controller.js')
> => import('../src/features/user/infrastructure/controllers/toggle-active-user.controller.js')

const readUserController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/read-user.controller.js')
> => import('../src/features/user/infrastructure/controllers/read-user.controller.js')

const deleteUserController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/delete-user.controller.js')
> => import('../src/features/user/infrastructure/controllers/delete-user.controller.js')

// Controladores de fotos de usuario y proyecto
const uploadUserPhotoController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/upload-user-photo.controller.js')
> => import('../src/features/user/infrastructure/controllers/upload-user-photo.controller.js')
const getUserPhotoController = (): Promise<
  typeof import('../src/features/user/infrastructure/controllers/get-user-photo.controller.js')
> => import('../src/features/user/infrastructure/controllers/get-user-photo.controller.js')
const uploadProjectPhotoController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/upload-project-photo.controller.js')
> =>
  import('../src/features/projects/infrastructure/controllers/upload-project-photo.controller.js')
const getProjectPhotoController = (): Promise<
  typeof import('../src/features/projects/infrastructure/controllers/get-project-photo.controller.js')
> => import('../src/features/projects/infrastructure/controllers/get-project-photo.controller.js')

router.get('/api-docs', async ({ response }) => {
  return response.redirect('/api-docs/index.html')
})

router.get('/swagger', async ({ response }) => {
  return response.redirect('/api-docs/index.html')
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
    router.get('/:id', [readProjectController, 'show']).where('id', '^[0-9]+$')
    router.post('/', [createProjectController, 'handle'])
    router.put('/:id', [updateProjectController, 'handle']).where('id', '^[0-9]+$')
    router.delete('/:id', [deleteProjectController, 'handle']).where('id', '^[0-9]+$')
    router
      .post('/:projectId/asana-sync', [asanaSyncController, 'handle'])
      .where('projectId', '^[0-9]+$')
    router.put('/:id/auto-sync', [updateAutoSyncController, 'handle']).where('id', '^[0-9]+$')
    router
      .get('/workspaces/:workspaceId/asana-projects', [getAsanaProjectsController, 'handle'])
      .where('workspaceId', '^[0-9]+$')
  })
  .prefix('api/v1/projects')
  .use(middleware.auth())
// Rutas de categorías
router
  .group(() => {
    router.get('/', [readCategoryController, 'index'])
    router.get('/:id', [readCategoryController, 'show']).where('id', '^[0-9]+$')
    router.post('/', [createCategoryController, 'handle'])
    router.put('/:id', [updateCategoryController, 'handle']).where('id', '^[0-9]+$')
    router.delete('/:id', [deleteCategoryController, 'handle']).where('id', '^[0-9]+$')
  })
  .prefix('api/v1/categories')
  .use(middleware.auth())

// Rutas de workspaces
router
  .group(() => {
    router.get('/', [readWorkspaceController, 'index'])
    router.get('/:id', [readWorkspaceController, 'show']).where('id', '^[0-9]+$')
    router.post('/', [createWorkspaceController, 'handle'])
    router.delete('/:id', [deleteWorkspaceController, 'handle']).where('id', '^[0-9]+$')
  })
  .prefix('api/v1/workspaces')
  .use(middleware.auth())

// Rutas de desarrolladores
router
  .group(() => {
    router.get('/', [readDeveloperController, 'index'])
    router.get('/:id', [readDeveloperController, 'show']).where('id', '^[0-9]+$')
    router.post('/', [createDeveloperController, 'handle'])
    router.put('/:id', [updateDeveloperController, 'handle']).where('id', '^[0-9]+$')
    router.delete('/:id', [deleteDeveloperController, 'handle']).where('id', '^[0-9]+$')
    router
      .get('/workspace/:workspaceId/asana-users', [
        asanaWorkspaceUsersController,
        'getWorkspaceUsers'
      ])
      .where('workspaceId', '^[0-9]+$')
    router
      .post('/:developerId/sync', [asanaWorkspaceUsersController, 'assignGid'])
      .where('developerId', '^[0-9]+$')
    router
      .delete('/:developerId/unsync', [asanaWorkspaceUsersController, 'clearAsanaGid'])
      .where('developerId', '^[0-9]+$')
  })
  .prefix('api/v1/developers')
  .use(middleware.auth())

// Rutas de objetivos
router
  .group(() => {
    router.get('/', [readObjectiveController, 'index'])
    router.get('/:id', [readObjectiveController, 'show']).where('id', '^[0-9]+$')
    router.post('/', [createObjectiveController, 'handle'])
    router.put('/:id', [updateObjectiveController, 'handle']).where('id', '^[0-9]+$')
    router.delete('/:id', [deleteObjectiveController, 'handle']).where('id', '^[0-9]+$')
    router
      .post('/:projectId/asana-sync', [asanaSyncObjectiveController, 'handle'])
      .where('projectId', '^[0-9]+$')
  })
  .prefix('api/v1/objectives')
  .use(middleware.auth())

// Rutas de personas
router
  .group(() => {
    router.get('/', [readPersonController, 'index'])
    router.get('/:id', [readPersonController, 'show']).where('id', '^[0-9]+$')
    router.post('/', [createPersonController, 'handle'])
    router.put('/:id', [updatePersonController, 'handle']).where('id', '^[0-9]+$')
    router.delete('/:id', [deletePersonController, 'handle']).where('id', '^[0-9]+$')
  })
  .prefix('api/v1/people')
  .use(middleware.auth())

router.get('api/v1/development-categories', [developmentCategories, 'show'])

router
  .get('api/v1/developers-repositories', [developmentCategories, 'developersRepositories'])
  .use(middleware.auth())

router
  .get('api/v1/complexity-grades', [developmentCategories, 'complexityGrades'])
  .use(middleware.auth())

router.get('api/v1/roles', [developmentCategories, 'roles']).use(middleware.auth())

router
  .get('api/v1/asana/auth/:userId', [asanaLoginController, 'redirect'])
  .where('userId', '^[0-9]+$')
router.get('api/v1/asana/callback', [asanaLoginController, 'callback'])

router
  .get('api/v1/asana/workspaces', [getAsanaWorkspacesController, 'handle'])
  .use(middleware.auth())

// Rutas de tareas
router
  .group(() => {
    router.get('/', [readTaskController, 'index'])
    router.get('/:id', [readTaskController, 'show']).where('id', '^[0-9]+$')
    router.post('/', [createTaskController, 'handle'])
    router.put('/:id', [updateTaskController, 'handle']).where('id', '^[0-9]+$')
    router.delete('/:id', [deleteTaskController, 'handle']).where('id', '^[0-9]+$')
    router
      .post('/:objectiveId/asana-sync', [asanaSyncTaskController, 'handle'])
      .where('objectiveId', '^[0-9]+$')
    router.get('/:id/actual-minutes', [actualMinutesController, 'show']).where('id', '^[0-9]+$')
    router.put('/:id/actual-minutes', [actualMinutesController, 'update']).where('id', '^[0-9]+$')
  })
  .prefix('api/v1/tasks')
  .use(middleware.auth())

// Rutas de webhooks de Asana
router
  .post('api/v1/asana/projects/:projectId/webhooks', [createWebhookController, 'handle'])
  .where('projectId', '^[0-9]+$')
  .use(middleware.auth())

// Ruta para obtener logs de Asana
router.get('api/v1/asana/logs', [getAsanaLogsController, 'handle']).use(middleware.auth())

// Ruta para recibir webhooks de Asana (sin autenticación)
router.post('webhooks/asana', [webhookListenerController, 'handle'])

// Ruta de prueba para verificar que el webhook listener funciona
router.get('webhooks/asana/test', [webhookListenerController, 'test'])

router
  .get('api/v1/asana/:workspaceId/teams', [getAsanaTeamsController, 'handle'])
  .where('workspaceId', '^[0-9]+$')
  .use(middleware.auth())

router.get('/', async (): Promise<{ hola: string }> => {
  return {
    hola: 'supernova'
  }
})

// Rutas de usuarios

router
  .group(() => {
    router.get('/', [readUserController, 'index'])
    router.get('/:id', [readUserController, 'show'])
    router.delete('/:id', [deleteUserController, 'handle'])
    router.post('/invite', [inviteUserController, 'handle'])
    router.post('/register', [registerUserController, 'handle'])
    router.put('/:id', [updateUserController, 'handle'])
    router.put('/:id/active', [toggleActiveUserController, 'handle'])
    router.put('/:id/update-email', [updateEmailController, 'handle'])
  })
  .prefix('api/v1/users')
  .use(middleware.auth())

// Rutas de imágenes de usuario
router.post('api/v1/users/photo', [uploadUserPhotoController, 'handle']).use(middleware.auth())
router.get('api/v1/users/photo', [getUserPhotoController, 'handle']).use(middleware.auth())
// Rutas de imágenes de proyecto
router
  .post('api/v1/projects/photo', [uploadProjectPhotoController, 'handle'])
  .use(middleware.auth())
router.get('api/v1/projects/photo', [getProjectPhotoController, 'handle']).use(middleware.auth())

// Ruta de confirmación de email (sin autenticación, solo token y email)
router.get('api/v1/new-email', async ({ response }) => {
  return response.download('start/views/email-confirmed.edge')
})

router.get('/register', async ({ response }) => {
  return response.download('start/views/register-user.edge')
})

// Rutas de GitLab (OAuth)
const gitlabLoginController = (): Promise<
  typeof import('../src/features/gitlab/infrastructure/controllers/gitlab-login.controller.js')
> => import('../src/features/gitlab/infrastructure/controllers/gitlab-login.controller.js')

router
  .get('api/v1/gitlab/auth/:userId', [gitlabLoginController, 'redirect'])
  .where('userId', '^[0-9]+$')
router.get('api/v1/gitlab/callback', [gitlabLoginController, 'callback'])
const getUserGroupsController = (): Promise<
  typeof import('../src/features/gitlab/infrastructure/controllers/get-user-groups.controller.js')
> => import('../src/features/gitlab/infrastructure/controllers/get-user-groups.controller.js')

const linkDeveloperWithGitlabController = (): Promise<
  typeof import('../src/features/gitlab/infrastructure/controllers/link-developer-with-gitlab.controller.js')
> =>
  import(
    '../src/features/gitlab/infrastructure/controllers/link-developer-with-gitlab.controller.js'
  )

const getGroupRepositoriesController = (): Promise<
  typeof import('../src/features/gitlab/infrastructure/controllers/get-group-repositories.controller.js')
> =>
  import('../src/features/gitlab/infrastructure/controllers/get-group-repositories.controller.js')

router.get('api/v1/gitlab/groups/:userId', [getUserGroupsController, 'handle'])
router.post('api/v1/gitlab/link-developer/:developerId', [
  linkDeveloperWithGitlabController,
  'handle'
])

// Rutas para repositorios de grupos de GitLab
router.get('api/v1/gitlab/groups/:gitlabGroupId/repositories', [
  getGroupRepositoriesController,
  'handle'
])
router.get('api/v1/gitlab/repositories/:gitlabProjectId', [
  getGroupRepositoriesController,
  'getRepositoryDetails'
])

// Controladores para Grupos de GitLab
const createGitlabGroupController = (): Promise<
  typeof import('../src/features/groups/infrastructure/controllers/create-gitlab-group.controller.js')
> => import('../src/features/groups/infrastructure/controllers/create-gitlab-group.controller.js')

const readGitlabGroupController = (): Promise<
  typeof import('../src/features/groups/infrastructure/controllers/read-gitlab-group.controller.js')
> => import('../src/features/groups/infrastructure/controllers/read-gitlab-group.controller.js')

const updateGitlabGroupController = (): Promise<
  typeof import('../src/features/groups/infrastructure/controllers/update-gitlab-group.controller.js')
> => import('../src/features/groups/infrastructure/controllers/update-gitlab-group.controller.js')

const deleteGitlabGroupController = (): Promise<
  typeof import('../src/features/groups/infrastructure/controllers/delete-gitlab-group.controller.js')
> => import('../src/features/groups/infrastructure/controllers/delete-gitlab-group.controller.js')

// Controladores para Repositorios
const repositoryController = (): Promise<
  typeof import('../src/features/repository/infrastructure/controllers/repository.controller.js')
> => import('../src/features/repository/infrastructure/controllers/repository.controller.js')

// Controladores para Ramas
const branchController = (): Promise<
  typeof import('../src/features/branch/infrastructure/controllers/branch.controller.js')
> => import('../src/features/branch/infrastructure/controllers/branch.controller.js')

// Rutas de Grupos de GitLab
router
  .group(() => {
    router.post('/', [createGitlabGroupController, 'handle'])
    router.get('/', [readGitlabGroupController, 'handleAll'])
    router.get('/with-subgroups', [readGitlabGroupController, 'handleWithSubgroups'])
    router.get('/:id', [readGitlabGroupController, 'handleById']).where('id', '^[0-9]+$')
    router.put('/:id', [updateGitlabGroupController, 'handle']).where('id', '^[0-9]+$')
    router.delete('/:id', [deleteGitlabGroupController, 'handle']).where('id', '^[0-9]+$')
  })
  .prefix('api/v1/gitlab-groups')
  .use(middleware.auth())

// Rutas de Repositorios
router
  .group(() => {
    router.post('/', [repositoryController, 'create'])
    router.post('/dispatch', [repositoryController, 'dispatch'])
    router.get('/', [repositoryController, 'index'])
    router.get('/:id', [repositoryController, 'show']).where('id', '^[0-9]+$')
    router.put('/:id', [repositoryController, 'update']).where('id', '^[0-9]+$')
    router.delete('/:id', [repositoryController, 'destroy']).where('id', '^[0-9]+$')
    router.post('/:id/developers', [repositoryController, 'addDeveloper']).where('id', '^[0-9]+$')
    router
      .delete('/:id/developers/:developerId', [repositoryController, 'removeDeveloper'])
      .where('id', '^[0-9]+$')
      .where('developerId', '^[0-9]+$')
    router.get('/:id/developers', [repositoryController, 'getDevelopers']).where('id', '^[0-9]+$')
    router
      .post('/:id/sync-branches', [repositoryController, 'syncBranches'])
      .where('id', '^[0-9]+$')
  })
  .prefix('api/v1/repositories')
  .use(middleware.auth())

// Rutas de Ramas
router
  .group(() => {
    router.post('/', [branchController, 'create'])
    router.get('/', [branchController, 'index'])
    router.get('/:id', [branchController, 'show']).where('id', '^[0-9]+$')
    router.put('/:id', [branchController, 'update']).where('id', '^[0-9]+$')
    router.delete('/:id', [branchController, 'destroy']).where('id', '^[0-9]+$')
    router
      .get('/repository/:repositoryId/default', [branchController, 'getDefaultBranch'])
      .where('repositoryId', '^[0-9]+$')
  })
  .prefix('api/v1/branches')
  .use(middleware.auth())
