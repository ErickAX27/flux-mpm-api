# Sincronización de Ramas de GitLab

## Descripción

Esta funcionalidad permite sincronizar automáticamente las ramas de un repositorio de GitLab con la base de datos local de la API. Cuando se crea un repositorio con un `gitlabId` válido, todas las ramas existentes en GitLab se importan automáticamente.

## Características

- **Sincronización automática**: Al crear un repositorio con `gitlabId`, todas las ramas se sincronizan automáticamente
- **Sincronización manual**: Endpoint para sincronizar ramas de un repositorio existente
- **Detección de ramas nuevas**: Solo se crean las ramas que no existen localmente
- **Actualización de propiedades**: Se actualizan las propiedades `isDefault` e `isProtected` de las ramas existentes

## Endpoints

### Sincronizar Ramas de un Repositorio

**POST** `/api/v1/repositories/{id}/sync-branches`

Sincroniza todas las ramas de un repositorio con GitLab.

#### Parámetros

- `id` (path, required): ID del repositorio local

#### Headers

- `Authorization: Bearer {token}`: Token de autenticación

#### Respuesta Exitosa (200)

```json
{
  "message": "Ramas sincronizadas exitosamente",
  "data": {
    "synced": 5,
    "created": 3,
    "updated": 2
  }
}
```

#### Respuesta de Error (400)

```json
{
  "error": "Repositorio no encontrado"
}
```

## Flujo de Sincronización

### Al Crear un Repositorio

1. Se crea el repositorio en GitLab (si no tiene `gitlabId`)
2. Se guarda el repositorio en la base de datos local
3. Se crea automáticamente la rama `main`
4. Se sincronizan todas las ramas existentes en GitLab

### Sincronización Manual

1. Se obtiene el token de GitLab del usuario
2. Se consultan todas las ramas del repositorio en GitLab
3. Se comparan con las ramas locales existentes
4. Se crean las ramas nuevas
5. Se actualizan las propiedades de las ramas existentes

## Estructura de Datos

### Rama en Base de Datos

```typescript
interface Branch {
  id?: number
  name: string
  isDefault: boolean
  isProtected: boolean
  repositoryId: number
  taskId: number
  gitlabId?: number | null
  createdAt?: DateTime
  updatedAt?: DateTime
  deletedAt?: DateTime | null
}
```

### Rama de GitLab

```typescript
interface GitlabBranch {
  name: string
  isDefault: boolean
  isProtected: boolean
  gitlabId: number | null
}
```

## Casos de Uso

### 1. Crear Repositorio Nuevo

```bash
POST /api/v1/repositories
{
  "name": "mi-proyecto",
  "projectId": 1,
  "description": "Descripción del proyecto"
}
```

**Resultado**: Se crea el repositorio en GitLab y se sincronizan todas las ramas automáticamente.

### 2. Crear Repositorio Existente

```bash
POST /api/v1/repositories
{
  "name": "proyecto-existente",
  "gitlabId": 12345,
  "projectId": 1,
  "description": "Repositorio existente en GitLab"
}
```

**Resultado**: Se guarda el repositorio local y se sincronizan todas las ramas existentes en GitLab.

### 3. Sincronizar Ramas Manualmente

```bash
POST /api/v1/repositories/1/sync-branches
```

**Resultado**: Se sincronizan todas las ramas del repositorio con ID 1.

## Manejo de Errores

- **Repositorio no encontrado**: Si el repositorio no existe localmente
- **Sin GitLab ID**: Si el repositorio no tiene un `gitlabId` válido
- **Error de GitLab API**: Si hay problemas de autenticación o permisos
- **Error de red**: Si no se puede conectar con GitLab

## Notas Importantes

1. **Tarea por defecto**: Las ramas se asocian a la tarea con ID 1 por defecto
2. **No se eliminan ramas**: La sincronización solo crea y actualiza, no elimina ramas locales
3. **Manejo de errores**: Los errores de sincronización no fallan la creación del repositorio
4. **Autenticación**: Se requiere un token válido de GitLab para el usuario

## Ejemplos de Uso

### JavaScript/TypeScript

```javascript
// Sincronizar ramas de un repositorio
const response = await fetch('/api/v1/repositories/1/sync-branches', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + token,
    'Content-Type': 'application/json'
  }
})

const result = await response.json()
console.log(`Sincronizadas: ${result.data.synced}`)
console.log(`Creadas: ${result.data.created}`)
console.log(`Actualizadas: ${result.data.updated}`)
```

### cURL

```bash
curl -X POST \
  http://localhost:3333/api/v1/repositories/1/sync-branches \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```
