import swaggerJsdoc from 'swagger-jsdoc'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FLUX MPM API',
      version: '1.0.0',
      description: 'Documentación de la API de FLUX MPM',
      contact: {
        name: 'Soporte FLUX',
        email: 'soporte@flux.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3333',
        description: 'Servidor de desarrollo'
      },
      {
        url: 'https://api.flux.com',
        description: 'Servidor de producción'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingrese el token JWT en el formato: Bearer <token>'
        }
      }
    },
    tags: [
      {
        name: 'Autenticación',
        description: 'Endpoints para la gestión de autenticación'
      }
    ]
  },
  apis: ['./app/controllers/*.ts']
}

const swaggerSpec = swaggerJsdoc(options)

export { swaggerSpec }
