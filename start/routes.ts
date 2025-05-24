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
router.get('/auth/me', [authController, 'getCurrentUser']).use(middleware.auth())
router.delete('/auth/logout', [authController, 'logout']).use(middleware.auth())
router.post('/auth/login', [authController, 'login'])

router.get('/', async (): Promise<{ hola: string }> => {
  return {
    hola: 'supernova'
  }
})
