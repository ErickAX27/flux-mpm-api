# Sincronización de Objetivos con Asana

## Descripción

Esta funcionalidad permite sincronizar los objetivos de un proyecto con Asana, creándolos como epics en la plataforma de gestión de proyectos. Los objetivos se crean con el formato "CÓDIGO Nombre" para facilitar su identificación.

## Características

- **Sincronización automática**: Al sincronizar un proyecto, sus objetivos se sincronizan automáticamente
- **Sincronización independiente**: Los objetivos se pueden sincronizar independientemente del proyecto
- **Actualización inteligente**: Si un objetivo ya existe en Asana, se actualiza en lugar de crear uno nuevo
- **Formato consistente**: Los objetivos se crean con el formato "CÓDIGO Nombre" (ej: "25FLMNXXXX Login")
- **Gestión de GIDs**: Se almacena el GID de Asana en la base de datos para futuras sincronizaciones

## Arquitectura

### Servicios

- **AsanaObjectiveService**: Maneja las operaciones con la API de Asana para objetivos/epics
- **AsanaSyncObjectiveUseCase**: Lógica de negocio para la sincronización de objetivos

### Repositorios

- **AsanaSyncObjectiveRepository**: Maneja la persistencia de objetivos con funcionalidades de sincronización

### Controladores

- **AsanaSyncObjectiveController**: Maneja las solicitudes HTTP para sincronización de objetivos

## Endpoints

### Sincronización de Proyecto Completo (Incluye Objetivos)

```
POST /api/v1/projects/{projectId}/asana-sync
```

Sincroniza el proyecto y todos sus objetivos con Asana.

### Sincronización Independiente de Objetivos

```
POST /api/v1/objectives/{projectId}/asana-sync
```

Sincroniza solo los objetivos de un proyecto específico. El proyecto debe estar previamente sincronizado con Asana.

## Flujo de Sincronización

1. **Verificación de permisos**: Se verifica que el usuario tenga acceso al proyecto
2. **Validación de token**: Se verifica que el token de Asana sea válido y no esté expirado
3. **Obtención de objetivos**: Se obtienen todos los objetivos activos del proyecto
4. **Consulta de objetivos existentes**: Se consultan los objetivos/epics existentes en Asana
5. **Procesamiento de objetivos**:
   - Si el objetivo ya existe en Asana (por nombre), se actualiza
   - Si no existe, se crea como nuevo epic
   - Se actualiza el GID en la base de datos

## Formato de Objetivos en Asana

Los objetivos se crean en Asana como epics con el siguiente formato:

- **Nombre**: `{CÓDIGO} {NOMBRE}` (ej: "25FLMNXXXX Login")
- **Descripción**: Contenido del campo `objective`
- **Tipo**: Epic (resource_subtype: 'epic')

## Requisitos

- Token de Asana válido para el usuario
- Proyecto debe existir y pertenecer al usuario
- Para sincronización independiente, el proyecto debe tener un GID de Asana

## Manejo de Errores

- **Token expirado**: Error 403 con mensaje de expiración
- **Proyecto no encontrado**: Error 404
- **Sin permisos**: Error 403
- **Proyecto sin GID**: Error 400 (solo para sincronización independiente)
- **Error de API**: Error 500 con detalles del error

## Ejemplo de Uso

```bash
# Sincronizar proyecto completo (incluye objetivos)
curl -X POST \
  http://localhost:3333/api/v1/projects/1/asana-sync \
  -H 'Authorization: Bearer YOUR_TOKEN'

# Sincronizar solo objetivos de un proyecto
curl -X POST \
  http://localhost:3333/api/v1/objectives/1/asana-sync \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

## Notas Técnicas

- Los objetivos se crean como epics en Asana para mejor organización
- Se utiliza el campo `objectiveGid` en el modelo para almacenar la referencia de Asana
- La sincronización es idempotente: múltiples ejecuciones no crean duplicados
- Se mantiene la consistencia entre la base de datos local y Asana
