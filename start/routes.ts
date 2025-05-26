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
import { middleware } from './kernel.js'
import { swaggerSpec } from '../config/swagger.js'

router.get('/api-docs', middleware.swagger)
router.get('/api-docs.json', () => {
  return swaggerSpec
})

// Rutas de autenticación
router.get('api/v1/auth/me', [authController, 'getCurrentUser']).use(middleware.auth())
router.delete('api/v1/auth/logout', [authController, 'logout']).use(middleware.auth())
router.post('api/v1/auth/login', [authController, 'login'])

router.get('/', async (): Promise<{ hola: string }> => {
  return {
    hola: 'supernova'
  }
})
