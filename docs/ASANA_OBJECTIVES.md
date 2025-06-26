# Sincronización de Objetivos con Asana

## Descripción

Esta funcionalidad permite sincronizar los objetivos de un proyecto con Asana, creando o actualizando epics en la plataforma. Los objetivos se crean como epics en Asana y se asigna como assignee al usuario que realiza la sincronización.

## Características

- **Creación de epics**: Los objetivos se crean como epics en Asana
- **Concatenación de código**: El nombre del epic incluye el código del objetivo al principio
- **Assignee automático**: El usuario que sincroniza se convierte en el assignee de los epics creados
- **Actualización de existentes**: Los epics existentes se actualizan si ya existen
- **Sincronización independiente**: Permite sincronizar solo los objetivos de un proyecto
- **Sincronización completa**: Los objetivos se sincronizan automáticamente al sincronizar un proyecto

## Arquitectura

### Servicios

- **AsanaObjectiveService**: Maneja las operaciones con la API de Asana para objetivos/epics
- **AsanaSyncUseCase**: Lógica de negocio para sincronización completa de proyectos
- **AsanaSyncObjectiveUseCase**: Lógica de negocio para sincronización independiente de objetivos

### Repositorios

- **AsanaSyncObjectiveRepository**: Maneja la persistencia de objetivos con funcionalidades de sincronización

### Controladores

- **AsanaSyncController**: Maneja las solicitudes HTTP para sincronización de proyectos
- **AsanaSyncObjectiveController**: Maneja las solicitudes HTTP para sincronización independiente de objetivos

## Endpoints

### Sincronización Completa de Proyecto

```
POST /api/v1/projects/{projectId}/asana-sync
```

Sincroniza un proyecto completo con Asana, incluyendo sus objetivos como epics.

### Sincronización Independiente de Objetivos

```
POST /api/v1/objectives/{projectId}/asana-sync
```

Sincroniza solo los objetivos de un proyecto con Asana como epics.

## Flujo de Sincronización

### Sincronización Completa

1. **Verificación de token**: Se verifica que el usuario tenga un token válido de Asana
2. **Obtención del proyecto**: Se obtiene el proyecto por su ID
3. **Verificación de permisos**: Se verifica que el proyecto pertenezca al usuario
4. **Obtención del GID del usuario**: Se obtiene el GID del usuario autenticado en Asana
5. **Sincronización del proyecto**: Se crea o actualiza el proyecto en Asana
6. **Sincronización de objetivos**: Se sincronizan todos los objetivos como epics con el usuario como assignee

### Sincronización Independiente

1. **Verificación de token**: Se verifica que el usuario tenga un token válido de Asana
2. **Obtención del proyecto**: Se obtiene el proyecto por su ID
3. **Verificación de permisos**: Se verifica que el proyecto pertenezca al usuario
4. **Verificación de GID**: Se verifica que el proyecto tenga un GID de Asana
5. **Obtención del GID del usuario**: Se obtiene el GID del usuario autenticado en Asana
6. **Sincronización de objetivos**: Se sincronizan todos los objetivos como epics con el usuario como assignee

## Formato de Nombres de Epics

Los epics en Asana se crean con el siguiente formato:

```
{CODIGO} {NOMBRE}
```

Ejemplo:

- Código: "OBJ-001"
- Nombre: "Implementar autenticación"
- Epic en Asana: "OBJ-001 Implementar autenticación"

## Assignee de los Epics

- **Usuario autenticado**: El usuario que realiza la sincronización se convierte en el assignee de los epics creados
- **Obtención automática**: El sistema obtiene automáticamente el GID del usuario de Asana usando el endpoint `/users/me`
- **Fallback**: Si no se puede obtener el GID del usuario, los epics se crean sin assignee asignado

## Requisitos

- Token de Asana válido para el usuario autenticado
- Proyecto debe existir en la base de datos
- Para sincronización independiente, el proyecto debe tener un GID de Asana
- El proyecto debe pertenecer al usuario autenticado

## Manejo de Errores

- **Token no encontrado**: Error 400
- **Token expirado**: Error 403 - "El token de Asana ha expirado. Por favor, refresque su sesión de Asana"
- **Proyecto no encontrado**: Error 404
- **Sin permisos**: Error 403 - "No tiene permisos para sincronizar este proyecto"
- **Proyecto sin GID**: Error 400 - "El proyecto debe estar sincronizado con Asana antes de sincronizar sus objetivos"
- **Error de API**: Error 500

## Ejemplo de Uso

### Sincronización Completa

```bash
curl -X POST \
  http://localhost:3333/api/v1/projects/1/asana-sync \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

**Respuesta exitosa:**

```json
{
  "id": 1,
  "name": "Mi Proyecto",
  "description": "Descripción del proyecto",
  "projectGid": "1202463514306541",
  "userId": 1,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### Sincronización Independiente

```bash
curl -X POST \
  http://localhost:3333/api/v1/objectives/1/asana-sync \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

**Respuesta exitosa:**

```json
{
  "message": "Objetivos sincronizados exitosamente con Asana"
}
```

## Notas Técnicas

- Se utiliza la API de Asana `/tasks` para crear y actualizar epics
- Los epics se marcan con `resource_subtype: 'epic'`
- El assignee se asigna usando el campo `assignee` en la creación del epic
- Se utiliza el endpoint `/users/me` para obtener el GID del usuario autenticado
- Los epics existentes se actualizan solo en nombre y descripción, no en assignee
- Solo los epics nuevos se crean con el assignee asignado
- Se requiere un token de Asana válido y no expirado para todas las operaciones
