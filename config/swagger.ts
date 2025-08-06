import swaggerJsdoc from 'swagger-jsdoc'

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
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            mensaje: {
              type: 'string',
              description: 'Mensaje de error descriptivo'
            },
            codigo: {
              type: 'string',
              description: 'Código de error único',
              example: 'AUTH_001'
            }
          }
        },
        ValidationError: {
          type: 'object',
          properties: {
            mensaje: {
              type: 'string',
              description: 'Mensaje de error de validación'
            },
            errores: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  campo: {
                    type: 'string',
                    description: 'Nombre del campo con error'
                  },
                  mensaje: {
                    type: 'string',
                    description: 'Mensaje de error específico del campo'
                  }
                }
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Autenticación',
        description: 'Endpoints para la gestión de autenticación y autorización'
      },
      {
        name: 'Projects',
        description: 'Endpoints para la gestión de proyectos'
      },
      {
        name: 'Objectives',
        description: 'Endpoints para la gestión de objetivos'
      },
      {
        name: 'Tasks',
        description: 'Endpoints para la gestión de tareas'
      },
      {
        name: 'Developers',
        description: 'Endpoints para la gestión de desarrolladores'
      },
      {
        name: 'Categories',
        description: 'Endpoints para la gestión de categorías'
      },
      {
        name: 'Workspaces',
        description: 'Endpoints para la gestión de workspaces de Asana'
      },
      {
        name: 'People',
        description: 'Endpoints para la gestión de personas'
      }
    ]
  },
  apis: [
    './app/controllers/*.ts',
    './src/features/projects/infrastructure/controllers/*.ts',
    './src/features/authentication/infrastructure/controllers/*.ts',
    './src/features/categories/infrastructure/controllers/*.ts',
    './src/features/developers/infrastructure/controllers/*.ts',
    './src/features/objectives/infrastructure/controllers/*.ts',
    './src/features/people/infrastructure/controllers/*.ts',
    './src/features/workspaces/infrastructure/controllers/*.ts',
    './src/features/asana/infrastructure/controllers/*.ts',
    './src/features/tasks/infrastructure/controllers/*.ts',
    './src/features/user/infrastructure/controllers/*.ts',
    './src/features/gitlab/infrastructure/controllers/*.ts',
    './src/features/branch/infrastructure/controllers/*.ts',
    './src/features/repository/infrastructure/controllers/*.ts',
    './src/features/groups/infrastructure/controllers/*.ts',
    './app/swagger/*.ts',
    './config/swagger.ts'
  ]
}

const swaggerSpec = swaggerJsdoc(options)

export { swaggerSpec }
