/**
 * @swagger
 * components:
 *   schemas:
 *     AsanaObjectiveLog:
 *       type: object
 *       description: Registro de eventos de objetivos de Asana
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del registro
 *           example: 1
 *         projectGid:
 *           type: string
 *           description: GID del proyecto en Asana
 *           example: "1202463514306541"
 *         taskGid:
 *           type: string
 *           description: GID de la tarea en Asana
 *           example: "1202463514306542"
 *         parentGid:
 *           type: string
 *           nullable: true
 *           description: GID del elemento padre en Asana
 *           example: "1202463514306543"
 *         action:
 *           type: string
 *           description: Acción realizada en el evento
 *           example: "created"
 *         resourceType:
 *           type: string
 *           description: Tipo de recurso afectado
 *           example: "task"
 *         userGid:
 *           type: string
 *           nullable: true
 *           description: GID del usuario que realizó la acción
 *           example: "1202463514306544"
 *         details:
 *           type: string
 *           nullable: true
 *           description: Detalles adicionales del evento
 *           example: "Tarea creada para el objetivo"
 *         objectiveId:
 *           type: integer
 *           nullable: true
 *           description: ID del objetivo relacionado
 *           example: 1
 *         projectId:
 *           type: integer
 *           nullable: true
 *           description: ID del proyecto relacionado
 *           example: 1
 *         eventDate:
 *           type: string
 *           format: date-time
 *           description: Fecha y hora del evento
 *           example: "2024-03-20T10:00:00Z"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación del registro
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T10:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         objective:
 *           $ref: '#/components/schemas/Objective'
 *         project:
 *           $ref: '#/components/schemas/Project'
 *       required:
 *         - projectGid
 *         - taskGid
 *         - action
 *         - resourceType
 *         - eventDate
 *
 *     Project:
 *       type: object
 *       description: Modelo de proyecto
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del proyecto
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre del proyecto
 *           example: "Proyecto de Desarrollo Web"
 *         photo:
 *           type: string
 *           nullable: true
 *           description: URL de la foto del proyecto
 *           example: "https://ejemplo.com/foto.jpg"
 *         description:
 *           type: string
 *           nullable: true
 *           description: Descripción del proyecto
 *           example: "Proyecto para desarrollar una aplicación web moderna"
 *         status:
 *           type: string
 *           enum: [analysis, active, pause, finished, cancelled]
 *           description: Estado actual del proyecto
 *           example: "active"
 *         personId:
 *           type: integer
 *           description: ID de la persona asignada al proyecto
 *           example: 1
 *         categoryId:
 *           type: integer
 *           description: ID de la categoría del proyecto
 *           example: 1
 *         workspaceId:
 *           type: integer
 *           description: ID del workspace del proyecto
 *           example: 1
 *         code:
 *           type: string
 *           description: Código único del proyecto
 *           example: "24PDW001001"
 *         uuid:
 *           type: string
 *           description: Token único del proyecto
 *           example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *         userId:
 *           type: integer
 *           description: ID del usuario que creó el proyecto
 *           example: 1
 *         projectGid:
 *           type: string
 *           nullable: true
 *           description: GID del proyecto en Asana
 *           example: "1202463514306541"
 *         teamGid:
 *           type: string
 *           nullable: true
 *           description: GID del equipo en Asana
 *           example: "1202463514306545"
 *         webhookOn:
 *           type: boolean
 *           description: Indica si los webhooks están activos
 *           example: false
 *         autoSync:
 *           type: boolean
 *           description: Indica si la sincronización automática está activa
 *           example: false
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         category:
 *           $ref: '#/components/schemas/Category'
 *         person:
 *           $ref: '#/components/schemas/Person'
 *         user:
 *           $ref: '#/components/schemas/User'
 *         workspace:
 *           $ref: '#/components/schemas/AsanaWorkspace'
 *       required:
 *         - name
 *         - status
 *         - personId
 *         - categoryId
 *         - workspaceId
 *         - code
 *         - uuid
 *         - userId
 *
 *     User:
 *       type: object
 *       description: Modelo de usuario del sistema
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del usuario
 *           example: 1
 *         email:
 *           type: string
 *           format: email
 *           description: Email del usuario
 *           example: "usuario@ejemplo.com"
 *         photo:
 *           type: string
 *           nullable: true
 *           description: URL de la foto del usuario
 *           example: "https://ejemplo.com/foto.jpg"
 *         active:
 *           type: integer
 *           description: Estado activo del usuario (1 = activo, 0 = inactivo)
 *           example: 1
 *         roleId:
 *           type: integer
 *           description: ID del rol del usuario
 *           example: 1
 *         personId:
 *           type: integer
 *           description: ID de la persona asociada al usuario
 *           example: 1
 *         userGid:
 *           type: string
 *           nullable: true
 *           description: GID del usuario en Asana
 *           example: "1202463514306546"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         role:
 *           $ref: '#/components/schemas/Role'
 *         person:
 *           $ref: '#/components/schemas/Person'
 *         developers:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Developer'
 *       required:
 *         - email
 *         - active
 *         - roleId
 *         - personId
 *
 *     Objective:
 *       type: object
 *       description: Modelo de objetivo de proyecto
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del objetivo
 *           example: 1
 *         projectId:
 *           type: integer
 *           description: ID del proyecto al que pertenece el objetivo
 *           example: 1
 *         objective:
 *           type: string
 *           description: Descripción del objetivo
 *           example: "Desarrollar una aplicación web moderna"
 *         code:
 *           type: string
 *           description: Código único del objetivo
 *           example: "OBJ001"
 *         name:
 *           type: string
 *           description: Nombre del objetivo
 *           example: "Desarrollo Web"
 *         objectiveGid:
 *           type: string
 *           nullable: true
 *           description: GID del objetivo en Asana
 *           example: "1202463514306547"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         project:
 *           $ref: '#/components/schemas/Project'
 *       required:
 *         - projectId
 *         - objective
 *         - code
 *         - name
 *
 *     Person:
 *       type: object
 *       description: Modelo de persona
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la persona
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre completo de la persona
 *           example: "Juan Pérez"
 *         email:
 *           type: string
 *           format: email
 *           description: Email de la persona
 *           example: "juan.perez@ejemplo.com"
 *         phone:
 *           type: string
 *           nullable: true
 *           description: Teléfono de la persona
 *           example: "+1234567890"
 *         photo:
 *           type: string
 *           nullable: true
 *           description: URL de la foto de la persona
 *           example: "https://ejemplo.com/foto.jpg"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - name
 *         - email
 *
 *     Role:
 *       type: object
 *       description: Modelo de rol de usuario
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del rol
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre del rol
 *           example: "Administrador"
 *         description:
 *           type: string
 *           nullable: true
 *           description: Descripción del rol
 *           example: "Rol con permisos administrativos"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - name
 *
 *     Category:
 *       type: object
 *       description: Modelo de categoría
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la categoría
 *           example: 1
 *         categoryName:
 *           type: string
 *           description: Nombre de la categoría
 *           example: "Desarrollo Web"
 *         categoryValue:
 *           type: string
 *           description: Valor de la categoría
 *           example: "WEB"
 *         code:
 *           type: string
 *           description: Código único de la categoría
 *           example: "CAT001"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - categoryName
 *         - categoryValue
 *         - code
 *
 *     Developer:
 *       type: object
 *       description: Modelo de desarrollador
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del desarrollador
 *           example: 1
 *         personId:
 *           type: integer
 *           description: ID de la persona asociada al desarrollador
 *           example: 1
 *         level:
 *           type: string
 *           enum: [SDL TRAINEE, SDL1, SDL2, SDL3, SDL TECH LEADER, SDL HEAD LEADER, SDL SPECIALIST]
 *           description: Nivel del desarrollador
 *           example: "SDL1"
 *         asanaId:
 *           type: string
 *           description: ID de Asana del desarrollador
 *           example: "123456789"
 *         gitlabId:
 *           type: string
 *           description: ID de GitLab del desarrollador
 *           example: "987654321"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - personId
 *         - level
 *         - asanaId
 *         - gitlabId
 *
 *     Task:
 *       type: object
 *       description: Modelo de tarea
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la tarea
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre de la tarea
 *           example: "Implementar autenticación"
 *         description:
 *           type: string
 *           nullable: true
 *           description: Descripción de la tarea
 *           example: "Implementar sistema de autenticación JWT"
 *         status:
 *           type: string
 *           enum: [pending, in_progress, completed, cancelled]
 *           description: Estado de la tarea
 *           example: "in_progress"
 *         priority:
 *           type: string
 *           enum: [low, medium, high, urgent]
 *           description: Prioridad de la tarea
 *           example: "high"
 *         projectId:
 *           type: integer
 *           description: ID del proyecto al que pertenece la tarea
 *           example: 1
 *         developerId:
 *           type: integer
 *           nullable: true
 *           description: ID del desarrollador asignado a la tarea
 *           example: 1
 *         taskGid:
 *           type: string
 *           nullable: true
 *           description: GID de la tarea en Asana
 *           example: "1202463514306548"
 *         complexityGradeId:
 *           type: integer
 *           nullable: true
 *           description: ID del grado de complejidad
 *           example: 1
 *         estimatedHours:
 *           type: number
 *           nullable: true
 *           description: Horas estimadas para completar la tarea
 *           example: 8.5
 *         actualHours:
 *           type: number
 *           nullable: true
 *           description: Horas reales utilizadas en la tarea
 *           example: 10.0
 *         startDate:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Fecha de inicio de la tarea
 *           example: "2024-03-20"
 *         endDate:
 *           type: string
 *           format: date
 *           nullable: true
 *           description: Fecha de finalización de la tarea
 *           example: "2024-03-25"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *       required:
 *         - name
 *         - status
 *         - priority
 *         - projectId
 *
 *     ComplexityGrade:
 *       type: object
 *       description: Modelo de grado de complejidad
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del grado de complejidad
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre del grado de complejidad
 *           example: "Baja"
 *         description:
 *           type: string
 *           nullable: true
 *           description: Descripción del grado de complejidad
 *           example: "Tareas simples y directas"
 *         value:
 *           type: integer
 *           description: Valor numérico del grado de complejidad
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - name
 *         - value
 *
 *     TaskCategory:
 *       type: object
 *       description: Modelo de categoría de tarea
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la categoría de tarea
 *           example: 1
 *         taskId:
 *           type: integer
 *           description: ID de la tarea
 *           example: 1
 *         developmentCategoryId:
 *           type: integer
 *           description: ID de la categoría de desarrollo
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - taskId
 *         - developmentCategoryId
 *
 *     DevelopmentCategory:
 *       type: object
 *       description: Modelo de categoría de desarrollo
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la categoría de desarrollo
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre de la categoría de desarrollo
 *           example: "Frontend"
 *         description:
 *           type: string
 *           nullable: true
 *           description: Descripción de la categoría de desarrollo
 *           example: "Desarrollo de interfaz de usuario"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - name
 *
 *     AsanaWorkspace:
 *       type: object
 *       description: Modelo de workspace de Asana
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del workspace
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre del workspace
 *           example: "Mi Workspace"
 *         workspaceGid:
 *           type: string
 *           description: GID del workspace en Asana
 *           example: "1202463514306541"
 *         userId:
 *           type: integer
 *           description: ID del usuario propietario del workspace
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - name
 *         - workspaceGid
 *         - userId
 *
 *     AsanaToken:
 *       type: object
 *       description: Modelo de token de Asana
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del token
 *           example: 1
 *         userId:
 *           type: integer
 *           description: ID del usuario propietario del token
 *           example: 1
 *         accessToken:
 *           type: string
 *           description: Token de acceso de Asana
 *           example: "1/1202463514306541:abc123def456..."
 *         refreshToken:
 *           type: string
 *           description: Token de actualización de Asana
 *           example: "1/1202463514306541:xyz789uvw012..."
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de expiración del token
 *           example: "2024-04-20T10:00:00Z"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *       required:
 *         - userId
 *         - accessToken
 *         - refreshToken
 *         - expiresAt
 *
 *     Branch:
 *       type: object
 *       description: Modelo de rama de repositorio
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la rama
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre de la rama
 *           example: "main"
 *         isDefault:
 *           type: boolean
 *           description: Indica si es la rama por defecto
 *           example: true
 *         isProtected:
 *           type: boolean
 *           description: Indica si la rama está protegida
 *           example: false
 *         repositoryId:
 *           type: integer
 *           description: ID del repositorio al que pertenece la rama
 *           example: 1
 *         taskId:
 *           type: integer
 *           nullable: true
 *           description: ID de la tarea asociada a la rama
 *           example: 1
 *         gitlabId:
 *           type: integer
 *           nullable: true
 *           description: ID de la rama en GitLab
 *           example: 12345
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         task:
 *           $ref: '#/components/schemas/Task'
 *         repository:
 *           $ref: '#/components/schemas/Repository'
 *       required:
 *         - name
 *         - isDefault
 *         - isProtected
 *         - repositoryId
 *
 *     RepositoryDeveloper:
 *       type: object
 *       description: Modelo de relación entre repositorio y desarrollador
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la relación
 *           example: 1
 *         repositoryId:
 *           type: integer
 *           description: ID del repositorio
 *           example: 1
 *         developerId:
 *           type: integer
 *           description: ID del desarrollador
 *           example: 1
 *         role:
 *           type: string
 *           enum: [guest, planner, reporter, developer, maintainer, owner]
 *           nullable: true
 *           description: Rol del desarrollador en el repositorio
 *           example: "developer"
 *         expirationDate:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de expiración del acceso
 *           example: "2024-12-31T23:59:59Z"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         repository:
 *           $ref: '#/components/schemas/Repository'
 *         developer:
 *           $ref: '#/components/schemas/Developer'
 *       required:
 *         - repositoryId
 *         - developerId
 *
 *     Repository:
 *       type: object
 *       description: Modelo de repositorio de GitLab
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del repositorio
 *           example: 1
 *         gitlabId:
 *           type: integer
 *           description: ID del repositorio en GitLab
 *           example: 12345
 *         name:
 *           type: string
 *           description: Nombre del repositorio
 *           example: "mi-proyecto"
 *         url:
 *           type: string
 *           description: URL del repositorio
 *           example: "https://gitlab.com/grupo/mi-proyecto.git"
 *         description:
 *           type: string
 *           nullable: true
 *           description: Descripción del repositorio
 *           example: "Repositorio del proyecto de desarrollo web"
 *         projectId:
 *           type: integer
 *           description: ID del proyecto asociado
 *           example: 1
 *         groupId:
 *           type: integer
 *           description: ID del grupo de GitLab
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         gitlabGroup:
 *           $ref: '#/components/schemas/GitlabGroup'
 *         branches:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Branch'
 *         repositoryDevelopers:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/RepositoryDeveloper'
 *         projectRepositories:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProjectRepository'
 *         project:
 *           $ref: '#/components/schemas/Project'
 *       required:
 *         - gitlabId
 *         - name
 *         - url
 *         - projectId
 *         - groupId
 *
 *     GitlabToken:
 *       type: object
 *       description: Modelo de token de GitLab
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del token
 *           example: 1
 *         accessToken:
 *           type: string
 *           description: Token de acceso de GitLab
 *           example: "glpat-abc123def456..."
 *         refreshToken:
 *           type: string
 *           description: Token de actualización de GitLab
 *           example: "glrt-xyz789uvw012..."
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de expiración del token
 *           example: "2024-04-20T10:00:00Z"
 *         userId:
 *           type: integer
 *           description: ID del usuario propietario del token
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         user:
 *           $ref: '#/components/schemas/User'
 *       required:
 *         - accessToken
 *         - refreshToken
 *         - expiresAt
 *         - userId
 *
 *     GitlabGroup:
 *       type: object
 *       description: Modelo de grupo de GitLab
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único del grupo
 *           example: 1
 *         name:
 *           type: string
 *           description: Nombre del grupo
 *           example: "Mi Grupo"
 *         gitlabId:
 *           type: integer
 *           description: ID del grupo en GitLab
 *           example: 12345
 *         path:
 *           type: string
 *           description: Ruta del grupo
 *           example: "mi-grupo"
 *         description:
 *           type: string
 *           nullable: true
 *           description: Descripción del grupo
 *           example: "Grupo para proyectos de desarrollo"
 *         visibility:
 *           type: string
 *           description: Visibilidad del grupo
 *           example: "private"
 *         parentGroupId:
 *           type: integer
 *           nullable: true
 *           description: ID del grupo padre
 *           example: 1
 *         workspaceId:
 *           type: integer
 *           description: ID del workspace asociado
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         parentGroup:
 *           $ref: '#/components/schemas/GitlabGroup'
 *         subGroups:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/GitlabGroup'
 *         workspace:
 *           $ref: '#/components/schemas/AsanaWorkspace'
 *       required:
 *         - name
 *         - gitlabId
 *         - path
 *         - visibility
 *         - workspaceId
 *
 *     ProjectRepository:
 *       type: object
 *       description: Modelo de relación entre proyecto y repositorio
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la relación
 *           example: 1
 *         projectId:
 *           type: integer
 *           description: ID del proyecto
 *           example: 1
 *         repositoryId:
 *           type: integer
 *           description: ID del repositorio
 *           example: 1
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de creación
 *           example: "2024-03-20T10:00:00Z"
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: Fecha de última actualización
 *           example: "2024-03-20T11:00:00Z"
 *         deletedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Fecha de eliminación (soft delete)
 *           example: null
 *         project:
 *           $ref: '#/components/schemas/Project'
 *         repository:
 *           $ref: '#/components/schemas/Repository'
 *       required:
 *         - projectId
 *         - repositoryId
 */
