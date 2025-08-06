# Gestión de Desarrolladores en Repositorios

## Descripción

Esta funcionalidad permite gestionar los desarrolladores que tienen acceso a los repositorios, incluyendo la asignación de roles específicos y fechas de expiración para el acceso.

## Características

- **Asignación de roles**: Diferentes niveles de acceso (guest, planner, reporter, developer, maintainer, owner)
- **Fechas de expiración**: Control temporal del acceso a los repositorios
- **Sincronización con GitLab**: Los roles se mapean automáticamente a niveles de acceso de GitLab
- **Soft delete**: Los desarrolladores removidos se marcan como eliminados pero no se borran físicamente

## Roles Disponibles

| Rol          | Descripción                              | Nivel GitLab |
| ------------ | ---------------------------------------- | ------------ |
| `guest`      | Acceso de solo lectura básico            | 10           |
| `planner`    | Puede planificar y ver issues            | 20           |
| `reporter`   | Puede reportar bugs y ver código         | 20           |
| `developer`  | Puede crear código y branches            | 30           |
| `maintainer` | Puede mergear y gestionar el repositorio | 40           |
| `owner`      | Control total del repositorio            | 50           |

## Endpoints

### Agregar Desarrollador a Repositorio

**POST** `/api/v1/repositories/{id}/developers`

Agrega un desarrollador como colaborador de un repositorio.

#### Parámetros

- `id` (path, required): ID del repositorio

#### Headers

- `Authorization: Bearer {token}`: Token de autenticación

#### Body

```json
{
  "developerId": 1,
  "role": "developer",
  "expirationDate": "2025-08-09"
}
```

#### Respuesta Exitosa (200)

```json
{
  "message": "Desarrollador agregado exitosamente"
}
```

#### Respuesta de Error (400)

```json
{
  "error": "El desarrollador ya está agregado a este repositorio"
}
```

### Remover Desarrollador de Repositorio

**DELETE** `/api/v1/repositories/{id}/developers/{developerId}`

Remueve un desarrollador como colaborador de un repositorio.

#### Parámetros

- `id` (path, required): ID del repositorio
- `developerId` (path, required): ID del desarrollador

#### Headers

- `Authorization: Bearer {token}`: Token de autenticación

#### Respuesta Exitosa (200)

```json
{
  "message": "Desarrollador removido exitosamente"
}
```

#### Respuesta de Error (400)

```json
{
  "error": "El desarrollador no está agregado a este repositorio"
}
```

### Obtener Desarrolladores de Repositorio

**GET** `/api/v1/repositories/{id}/developers`

Obtiene todos los desarrolladores colaboradores de un repositorio.

#### Parámetros

- `id` (path, required): ID del repositorio

#### Headers

- `Authorization: Bearer {token}`: Token de autenticación

#### Respuesta Exitosa (200)

```json
[
  {
    "id": 1,
    "personId": 1,
    "gitlabUserId": 12345,
    "role": "developer",
    "expirationDate": "2025-08-09T23:59:59.000Z",
    "person": {
      "id": 1,
      "name": "Juan Pérez",
      "email": "juan@example.com"
    }
  }
]
```

## Estructura de Datos

### RepositoryDeveloper

```typescript
interface RepositoryDeveloper {
  id: number
  repositoryId: number
  developerId: number
  role: 'guest' | 'planner' | 'reporter' | 'developer' | 'maintainer' | 'owner' | null
  expirationDate: DateTime | null
  createdAt: DateTime
  updatedAt: DateTime
  deletedAt: DateTime | null
}
```

### AddDeveloperRequest

```typescript
interface AddDeveloperRequest {
  repositoryId: number
  developerId: number
  role?: 'guest' | 'planner' | 'reporter' | 'developer' | 'maintainer' | 'owner' | null
  expirationDate?: DateTime | null
}
```

## Casos de Uso

### 1. Agregar Desarrollador con Rol Específico

```bash
POST /api/v1/repositories/1/developers
{
  "developerId": 1,
  "role": "developer"
}
```

### 2. Agregar Desarrollador con Fecha de Expiración

```bash
POST /api/v1/repositories/1/developers
{
  "developerId": 2,
  "role": "maintainer",
  "expirationDate": "2025-08-09"
}
```

### 3. Agregar Desarrollador Temporal

```bash
POST /api/v1/repositories/1/developers
{
  "developerId": 3,
  "role": "guest",
  "expirationDate": "2025-06-30"
}
```

### 4. Remover Desarrollador

```bash
DELETE /api/v1/repositories/1/developers/1
```

## Mapeo de Roles a GitLab

Los roles se mapean automáticamente a los niveles de acceso de GitLab:

- `guest` → Guest (10)
- `reporter` → Reporter (20)
- `developer` → Developer (30)
- `maintainer` → Maintainer (40)
- `owner` → Owner (50)

## Manejo de Errores

- **Desarrollador ya agregado**: Si el desarrollador ya está en el repositorio
- **Desarrollador no encontrado**: Si el desarrollador no existe
- **Repositorio no encontrado**: Si el repositorio no existe
- **Rol inválido**: Si se proporciona un rol no válido
- **Fecha inválida**: Si el formato de fecha de expiración es incorrecto
- **Error de GitLab**: Si hay problemas al sincronizar con GitLab

## Notas Importantes

1. **Soft Delete**: Los desarrolladores removidos se marcan como eliminados pero no se borran físicamente
2. **Sincronización GitLab**: Los cambios se reflejan automáticamente en GitLab
3. **Fechas de Expiración**: Se aceptan en formato YYYY-MM-DD (ej: 2025-08-09) o ISO 8601 completo
4. **Roles por Defecto**: Si no se especifica rol, se asigna como "developer"
5. **Validación**: Se valida que el desarrollador y repositorio existan antes de crear la relación
6. **Formato GitLab**: Las fechas se convierten automáticamente al formato requerido por GitLab (YYYY-MM-DD)

## Ejemplos de Uso

### JavaScript/TypeScript

```javascript
// Agregar desarrollador
const response = await fetch('/api/v1/repositories/1/developers', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    developerId: 1,
    role: 'developer',
    expirationDate: '2025-08-09'
  })
})

// Remover desarrollador
const deleteResponse = await fetch('/api/v1/repositories/1/developers/1', {
  method: 'DELETE',
  headers: {
    Authorization: 'Bearer ' + token
  }
})

// Obtener desarrolladores
const developersResponse = await fetch('/api/v1/repositories/1/developers', {
  headers: {
    Authorization: 'Bearer ' + token
  }
})
const developers = await developersResponse.json()
```

### cURL

```bash
# Agregar desarrollador
curl -X POST \
  http://localhost:3333/api/v1/repositories/1/developers \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "developerId": 1,
    "role": "developer",
    "expirationDate": "2025-08-09"
  }'

# Remover desarrollador
curl -X DELETE \
  http://localhost:3333/api/v1/repositories/1/developers/1 \
  -H "Authorization: Bearer YOUR_TOKEN"

# Obtener desarrolladores
curl -X GET \
  http://localhost:3333/api/v1/repositories/1/developers \
  -H "Authorization: Bearer YOUR_TOKEN"
```
