// import type { HttpContext } from '@adonisjs/core/http'
// /**
//  * @swagger
//  * tags:
//  *   name: Usuarios
//  *   description: Endpoints para la gestión de usuarios del sistema
//  */
// export default class UsersController {
//   /**
//    * @swagger
//    * /api/users:
//    *   get:
//    *     tags: [Usuarios]
//    *     summary: Listar usuarios
//    *     description: Obtiene la lista de usuarios registrados en el sistema
//    *     operationId: listUsers
//    *     security:
//    *       - bearerAuth: []
//    *     parameters:
//    *       - in: query
//    *         name: page
//    *         schema:
//    *           type: integer
//    *           default: 1
//    *         description: Número de página para paginación
//    *       - in: query
//    *         name: limit
//    *         schema:
//    *           type: integer
//    *           default: 10
//    *         description: Número de elementos por página
//    *     responses:
//    *       200:
//    *         description: Lista de usuarios obtenida exitosamente
//    *         content:
//    *           application/json:
//    *             schema:
//    *               type: object
//    *               properties:
//    *                 data:
//    *                   type: array
//    *                   items:
//    *                     type: object
//    *                     properties:
//    *                       id:
//    *                         type: number
//    *                         example: 1
//    *                         description: ID único del usuario
//    *                       email:
//    *                         type: string
//    *                         format: email
//    *                         example: usuario@flux.com
//    *                         description: Correo electrónico del usuario
//    *                       name:
//    *                         type: string
//    *                         example: "Juan Pérez"
//    *                         description: Nombre completo del usuario
//    *                       createdAt:
//    *                         type: string
//    *                         format: date-time
//    *                         example: "2024-03-20T10:00:00Z"
//    *                         description: Fecha de creación del usuario
//    *                 meta:
//    *                   type: object
//    *                   properties:
//    *                     total:
//    *                       type: number
//    *                       example: 100
//    *                       description: Total de usuarios
//    *                     page:
//    *                       type: number
//    *                       example: 1
//    *                       description: Página actual
//    *                     limit:
//    *                       type: number
//    *                       example: 10
//    *                       description: Elementos por página
//    *       401:
//    *         description: No autorizado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       500:
//    *         description: Error interno del servidor
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    */
//   async index({}: HttpContext) {
//     // console.log('Hello World User API')
//     return 'Hello World User API'
//   }

//   /**
//    * @swagger
//    * /api/users:
//    *   post:
//    *     tags: [Usuarios]
//    *     summary: Crear usuario
//    *     description: Crea un nuevo usuario en el sistema
//    *     operationId: createUser
//    *     security:
//    *       - bearerAuth: []
//    *     requestBody:
//    *       required: true
//    *       content:
//    *         application/json:
//    *           schema:
//    *             type: object
//    *             required:
//    *               - email
//    *               - password
//    *               - name
//    *             properties:
//    *               email:
//    *                 type: string
//    *                 format: email
//    *                 example: nuevo@flux.com
//    *                 description: Correo electrónico del usuario
//    *               password:
//    *                 type: string
//    *                 format: password
//    *                 example: "********"
//    *                 description: Contraseña del usuario
//    *               name:
//    *                 type: string
//    *                 example: "Nuevo Usuario"
//    *                 description: Nombre completo del usuario
//    *     responses:
//    *       201:
//    *         description: Usuario creado exitosamente
//    *         content:
//    *           application/json:
//    *             schema:
//    *               type: object
//    *               properties:
//    *                 id:
//    *                   type: number
//    *                   example: 1
//    *                   description: ID del usuario creado
//    *                 message:
//    *                   type: string
//    *                   example: "Usuario creado exitosamente"
//    *       400:
//    *         description: Datos inválidos
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       401:
//    *         description: No autorizado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       500:
//    *         description: Error interno del servidor
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    */
//   async store({ request }: HttpContext) {}

//   /**
//    * @swagger
//    * /api/v1/users/{id}:
//    *   get:
//    *     tags: [Usuarios]
//    *     summary: Obtener usuario
//    *     description: Obtiene la información detallada de un usuario específico
//    *     operationId: getUser
//    *     security:
//    *       - bearerAuth: []
//    *     parameters:
//    *       - in: path
//    *         name: id
//    *         required: true
//    *         schema:
//    *           type: integer
//    *         description: ID del usuario
//    *     responses:
//    *       200:
//    *         description: Información del usuario obtenida exitosamente
//    *         content:
//    *           application/json:
//    *             schema:
//    *               type: object
//    *               properties:
//    *                 id:
//    *                   type: number
//    *                   example: 1
//    *                   description: ID del usuario
//    *                 email:
//    *                   type: string
//    *                   format: email
//    *                   example: usuario@flux.com
//    *                   description: Correo electrónico del usuario
//    *                 name:
//    *                   type: string
//    *                   example: "Juan Pérez"
//    *                   description: Nombre completo del usuario
//    *                 createdAt:
//    *                   type: string
//    *                   format: date-time
//    *                   example: "2024-03-20T10:00:00Z"
//    *                   description: Fecha de creación del usuario
//    *       401:
//    *         description: No autorizado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       404:
//    *         description: Usuario no encontrado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       500:
//    *         description: Error interno del servidor
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    */
//   async show({ params }: HttpContext) {}

//   /**
//    * @swagger
//    * /api/v1/users/{id}:
//    *   put:
//    *     tags: [Usuarios]
//    *     summary: Actualizar usuario
//    *     description: Actualiza la información de un usuario existente
//    *     operationId: updateUser
//    *     security:
//    *       - bearerAuth: []
//    *     parameters:
//    *       - in: path
//    *         name: id
//    *         required: true
//    *         schema:
//    *           type: integer
//    *         description: ID del usuario
//    *     requestBody:
//    *       required: true
//    *       content:
//    *         application/json:
//    *           schema:
//    *             type: object
//    *             properties:
//    *               email:
//    *                 type: string
//    *                 format: email
//    *                 example: actualizado@flux.com
//    *                 description: Nuevo correo electrónico del usuario
//    *               name:
//    *                 type: string
//    *                 example: "Usuario Actualizado"
//    *                 description: Nuevo nombre del usuario
//    *     responses:
//    *       200:
//    *         description: Usuario actualizado exitosamente
//    *         content:
//    *           application/json:
//    *             schema:
//    *               type: object
//    *               properties:
//    *                 message:
//    *                   type: string
//    *                   example: "Usuario actualizado exitosamente"
//    *       400:
//    *         description: Datos inválidos
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       401:
//    *         description: No autorizado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       404:
//    *         description: Usuario no encontrado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       500:
//    *         description: Error interno del servidor
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    */
//   async update({ params, request }: HttpContext) {}

//   /**
//    * @swagger
//    * /api/v1/users/{id}:
//    *   delete:
//    *     tags: [Usuarios]
//    *     summary: Eliminar usuario
//    *     description: Elimina un usuario del sistema
//    *     operationId: deleteUser
//    *     security:
//    *       - bearerAuth: []
//    *     parameters:
//    *       - in: path
//    *         name: id
//    *         required: true
//    *         schema:
//    *           type: integer
//    *         description: ID del usuario
//    *     responses:
//    *       200:
//    *         description: Usuario eliminado exitosamente
//    *         content:
//    *           application/json:
//    *             schema:
//    *               type: object
//    *               properties:
//    *                 message:
//    *                   type: string
//    *                   example: "Usuario eliminado exitosamente"
//    *       401:
//    *         description: No autorizado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       404:
//    *         description: Usuario no encontrado
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    *       500:
//    *         description: Error interno del servidor
//    *         content:
//    *           application/json:
//    *             schema:
//    *               $ref: '#/components/schemas/Error'
//    */
//   async destroy({ params }: HttpContext) {}
// }
