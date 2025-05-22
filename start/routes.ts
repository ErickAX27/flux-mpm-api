/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import router from '@adonisjs/core/services/router'
import authController from '../app/controllers/auth_controller.js'
import { middleware } from './kernel.js'
import { swaggerSpec } from '../config/swagger.js'

// Rutas de Swagger
router.get('/api-docs.json', (): typeof swaggerSpec => {
  return swaggerSpec
})

router.get('/api-docs', async ({ response }): Promise<void> => {
  return response.redirect('/api-docs/index.html')
})

// Rutas de autenticación
router.get('/auth/me', [authController, 'getCurrentUser']).use(
  middleware.auth(),
)
router.delete('/auth/logout', [authController, 'logout']).use(
  middleware.auth(),
)
router.post('/auth/login', [authController, 'login'])

router.get('/', async (): Promise<{ hola: string }> => {
  return {
    hola: 'supernova'
  }
})
