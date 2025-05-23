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

// Servir la interfaz de Swagger UI
// Elimina todas las rutas manuales de Swagger y reemplázalas por:
router.get('/api-docs', middleware.swagger) // Asegúrate de registrar el middleware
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
