# Documentación de Swagger para FLUX MPM API

## Descripción General

Esta documentación explica cómo se han implementado los schemas de Swagger para todos los modelos de la aplicación FLUX MPM API. Los schemas están definidos en el archivo `app/swagger/schemas.ts` y se utilizan en los controladores para generar documentación automática.

## Estructura de Schemas

### Ubicación de Archivos

- **Schemas principales**: `app/swagger/schemas.ts`
- **Configuración de Swagger**: `config/swagger.ts`
- **Controladores con documentación**: `app/controllers/` y `src/features/*/infrastructure/controllers/`

### Modelos Documentados

Los siguientes modelos están completamente documentados con sus schemas de Swagger:

1. **AsanaObjectiveLog** - Registro de eventos de objetivos de Asana
2. **Project** - Modelo de proyecto
3. **User** - Modelo de usuario del sistema
4. **Objective** - Modelo de objetivo de proyecto
5. **Person** - Modelo de persona
6. **Role** - Modelo de rol de usuario
7. **Category** - Modelo de categoría
8. **Developer** - Modelo de desarrollador
9. **Task** - Modelo de tarea
10. **ComplexityGrade** - Modelo de grado de complejidad
11. **TaskCategory** - Modelo de categoría de tarea
12. **DevelopmentCategory** - Modelo de categoría de desarrollo
13. **AsanaWorkspace** - Modelo de workspace de Asana
14. **AsanaToken** - Modelo de token de Asana

## Cómo Usar los Schemas

### 1. Referenciar Schemas en Controladores

Para usar un schema en un controlador, simplemente referencia el schema usando `$ref`:

```typescript
/**
 * @swagger
 * /api/v1/example:
 *   get:
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AsanaObjectiveLog'
 */
```

### 2. Ejemplo de Controlador Completo

```typescript
import { HttpContext } from '@adonisjs/core/http'
import AsanaObjectiveLog from '#models/asana_objective_log'

export default class AsanaObjectiveLogController {
  /**
   * @swagger
   * /api/v1/asana-objective-logs:
   *   get:
   *     tags:
   *       - AsanaObjectiveLog
   *     summary: Obtener todos los logs
   *     description: Retorna una lista de logs de objetivos de Asana
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *         description: Número de página
   *     responses:
   *       200:
   *         description: Lista obtenida exitosamente
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 data:
   *                   type: array
   *                   items:
   *                     $ref: '#/components/schemas/AsanaObjectiveLog'
   *       401:
   *         description: No autorizado
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  async index({ request, response }: HttpContext) {
    // Implementación del método
  }
}
```

### 3. Estructura de un Schema

Cada schema incluye:

- **type**: Tipo de dato (object, array, string, integer, etc.)
- **description**: Descripción del modelo
- **properties**: Propiedades del modelo con sus tipos y descripciones
- **required**: Campos obligatorios
- **examples**: Ejemplos de valores
- **format**: Formato específico (date-time, email, etc.)
- **nullable**: Indica si el campo puede ser null
- **enum**: Valores permitidos para campos específicos

### 4. Relaciones entre Modelos

Los schemas incluyen referencias a otros modelos usando `$ref`:

```yaml
objective:
  $ref: '#/components/schemas/Objective'
project:
  $ref: '#/components/schemas/Project'
```

## Acceso a la Documentación

### URLs de Acceso

- **Interfaz de Swagger UI**: `http://localhost:3333/swagger`
- **JSON de la especificación**: `http://localhost:3333/api-docs.json`

### Navegación en Swagger UI

1. **Schemas**: En la sección "Schemas" encontrarás todos los modelos documentados
2. **Endpoints**: Cada endpoint muestra los schemas utilizados en requests y responses
3. **Try it out**: Puedes probar los endpoints directamente desde la interfaz

## Agregar Nuevos Schemas

### 1. Crear el Schema

Agrega el nuevo schema en `app/swagger/schemas.ts`:

```typescript
/**
 * @swagger
 * components:
 *   schemas:
 *     NuevoModelo:
 *       type: object
 *       description: Descripción del nuevo modelo
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único
 *           example: 1
 *         // ... más propiedades
 *       required:
 *         - campo1
 *         - campo2
 */
```

### 2. Usar en Controladores

Referencia el schema en tus controladores:

```typescript
/**
 * @swagger
 * /api/v1/nuevo-endpoint:
 *   get:
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NuevoModelo'
 */
```

## Mejores Prácticas

### 1. Documentación Consistente

- Usa descripciones claras y en español
- Incluye ejemplos relevantes
- Mantén la consistencia en el formato

### 2. Validación de Datos

- Especifica campos requeridos
- Define tipos de datos correctos
- Incluye formatos cuando sea necesario (date-time, email, etc.)

### 3. Relaciones

- Usa `$ref` para referenciar otros schemas
- Documenta las relaciones entre modelos
- Incluye arrays de objetos relacionados cuando sea apropiado

### 4. Errores

- Usa el schema `Error` para respuestas de error
- Incluye códigos de error específicos
- Proporciona mensajes descriptivos

## Ejemplos de Uso

### Ejemplo 1: Lista con Paginación

```typescript
/**
 * @swagger
 * /api/v1/projects:
 *   get:
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Project'
 *                 meta:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     total:
 *                       type: integer
 */
```

### Ejemplo 2: Crear con Validación

```typescript
/**
 * @swagger
 * /api/v1/projects:
 *   post:
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - status
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Proyecto de Desarrollo"
 *               status:
 *                 type: string
 *                 enum: [active, paused, finished]
 *     responses:
 *       201:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Project'
 */
```

## Troubleshooting

### Problema: Los schemas no aparecen en Swagger UI

**Solución**: Verifica que el archivo `app/swagger/schemas.ts` esté incluido en la configuración de Swagger en `config/swagger.ts`.

### Problema: Referencias no funcionan

**Solución**: Asegúrate de que el nombre del schema en `$ref` coincida exactamente con el definido en `schemas.ts`.

### Problema: Errores de sintaxis

**Solución**: Valida la sintaxis YAML de tus comentarios Swagger usando herramientas como Swagger Editor.

## Conclusión

La documentación de Swagger está completamente integrada en la API de FLUX MPM. Todos los modelos están documentados y pueden ser referenciados en los controladores. Esto proporciona una documentación automática, interactiva y siempre actualizada de la API.
