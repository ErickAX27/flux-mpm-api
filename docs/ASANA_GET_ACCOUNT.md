# Gestión de Usuarios de Asana para Desarrolladores

## Descripción

Esta funcionalidad permite gestionar la vinculación entre desarrolladores y cuentas de Asana de forma segura. En lugar de verificar emails automáticamente, ahora se obtienen todos los usuarios del workspace y se permite asignar GIDs manualmente.

## Características

- **Consulta de usuarios del workspace**: Obtiene todos los usuarios disponibles en el workspace de Asana
- **Exclusión automática**: Excluye automáticamente los GIDs ya registrados en desarrolladores
- **Asignación manual**: Permite asignar un GID específico a un desarrollador enviándolo en el body
- **Validación de seguridad**: Verifica que el GID existe en Asana y no esté duplicado
- **Manejo de errores**: Retorna errores específicos para diferentes situaciones

## Arquitectura

### Servicios

- **AsanaAccountService**: Maneja las operaciones con la API de Asana para usuarios
- **AsanaGetWorkspaceUsersUseCase**: Lógica de negocio para obtener usuarios del workspace
- **AsanaAssignGidUseCase**: Lógica de negocio para asignar GIDs manualmente

### Repositorios

- **AsanaSyncDeveloperRepository**: Maneja la persistencia de desarrolladores con funcionalidades de sincronización

### Controladores

- **AsanaWorkspaceUsersController**: Maneja las solicitudes HTTP para gestión de usuarios de Asana

## Endpoints

### Obtener Usuarios del Workspace

```
GET /api/v1/developers/asana-workspace-users
```

Obtiene todos los usuarios del workspace de Asana, excluyendo los GIDs ya registrados en desarrolladores.

### Asignar GID a Desarrollador

```
POST /api/v1/developers/{developerId}/asana-assign-gid
```

Asigna un GID específico de Asana a un desarrollador.

**Body:**

```json
{
  "asanaGid": "1202463514306541"
}
```

## Flujo de Obtención de Usuarios

1. **Verificación de token**: Se verifica que el usuario tenga un token válido de Asana
2. **Obtención de desarrolladores**: Se obtienen todos los desarrolladores de la base de datos
3. **Extracción de GIDs**: Se extraen los GIDs ya registrados para excluirlos
4. **Consulta a Asana**: Se consultan todos los usuarios del workspace
5. **Filtrado**: Se excluyen los usuarios ya registrados
6. **Respuesta**: Se retorna la lista de usuarios disponibles

## Flujo de Asignación de GID

1. **Verificación de token**: Se verifica que el usuario tenga un token válido de Asana
2. **Obtención del desarrollador**: Se obtiene el desarrollador por su ID
3. **Validación del GID**: Se verifica que el GID existe en Asana
4. **Verificación de duplicado**: Se verifica que el GID no esté ya asignado a otro desarrollador
5. **Asignación**: Se asigna el GID al desarrollador
6. **Respuesta**: Se retorna el GID asignado

## Requisitos

- Token de Asana válido para el usuario autenticado
- Desarrollador debe existir en la base de datos
- GID debe existir en el workspace de Asana
- GID no debe estar ya asignado a otro desarrollador

## Manejo de Errores

- **Token no encontrado**: Error 400
- **Token expirado**: Error 403 - "El token de Asana ha expirado. Por favor, refresque su sesión de Asana"
- **Desarrollador no encontrado**: Error 404
- **GID no existe en Asana**: Error 404
- **GID ya asignado**: Error 409 - "El GID {gid} ya está asignado a otro desarrollador"
- **Error de API**: Error 500

## Ejemplo de Uso

### Obtener Usuarios del Workspace

```bash
curl -X GET \
  http://localhost:3333/api/v1/developers/asana-workspace-users \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

**Respuesta exitosa:**

```json
{
  "users": [
    {
      "gid": "1202463514306541",
      "name": "John Doe",
      "email": "john.doe@example.com"
    },
    {
      "gid": "1202463514306542",
      "name": "Jane Smith",
      "email": "jane.smith@example.com"
    }
  ],
  "message": "Usuarios del workspace obtenidos exitosamente"
}
```

### Asignar GID a Desarrollador

```bash
curl -X POST \
  http://localhost:3333/api/v1/developers/1/asana-assign-gid \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
    "asanaGid": "1202463514306541"
  }'
```

**Respuesta exitosa:**

```json
{
  "asanaGid": "1202463514306541",
  "message": "GID de Asana asignado exitosamente"
}
```

**Respuesta de error (GID ya asignado):**

```json
{
  "error": "El GID 1202463514306541 ya está asignado a otro desarrollador"
}
```

**Respuesta de error (token expirado):**

```json
{
  "error": "El token de Asana ha expirado. Por favor, refresque su sesión de Asana"
}
```

## Notas Técnicas

- Se utiliza la API de Asana `/users` para obtener usuarios del workspace
- Se filtra por workspace usando la variable de entorno `ASANA_WORKSPACE_ID`
- Los GIDs se almacenan en el campo `asanaAccountGid` del modelo Developer
- Se requiere un token de Asana válido y no expirado para todas las operaciones
- La verificación de expiración se realiza comparando `expiresAt` con la fecha actual
- Se valida que el GID existe en Asana antes de asignarlo
- Se previene la asignación duplicada de GIDs entre desarrolladores
