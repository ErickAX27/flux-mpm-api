# Configuración de Asana para FLUX MPM API

Este documento explica cómo configurar la integración con Asana para el sistema de proyectos.

## Variables de Entorno Requeridas

Agrega las siguientes variables a tu archivo `.env`:

```env
# Configuración OAuth 2.0 de Asana
ASANA_CLIENT_ID=tu_client_id_de_asana
ASANA_CLIENT_SECRET=tu_client_secret_de_asana
ASANA_REDIRECT_URI=http://localhost:3333/api/v1/asana/callback

# ID del workspace de Asana donde se crearán los proyectos
ASANA_WORKSPACE_ID=tu_workspace_id_de_asana

# Clave secreta para encriptar los tokens de Asana (cambia esto por una clave segura)
ASANA_TOKEN_SECRET=tu_clave_secreta_para_encriptar_tokens

# URLs opcionales para redirección después del OAuth
ASANA_OAUTH_REDIRECT_URL=http://localhost:3000/dashboard
ASANA_OAUTH_ERROR_REDIRECT_URL=http://localhost:3000/error
```

## Cómo Obtener las Credenciales de Asana

### 1. Crear una Aplicación en Asana

1. Ve a [Asana Developer Console](https://app.asana.com/0/developer-console)
2. Haz clic en "Create a new app"
3. Completa la información de tu aplicación:
   - **App name**: FLUX MPM API
   - **App description**: Integración para sincronizar proyectos con Asana
   - **App website**: URL de tu aplicación
   - **Redirect URI**: `http://localhost:3333/api/v1/asana/callback` (para desarrollo)

### 2. Obtener el Client ID y Client Secret

Después de crear la aplicación, encontrarás:

- **Client ID**: En la página principal de tu aplicación
- **Client Secret**: En la sección "App credentials"

### 3. Obtener el Workspace ID

1. Ve a tu workspace de Asana
2. En la URL, verás algo como: `https://app.asana.com/0/1234567890/list`
3. El número `1234567890` es tu Workspace ID

## Endpoints Disponibles

### Autenticación OAuth 2.0

- **GET** `/api/v1/asana/auth/:userId` - Inicia el flujo de autenticación OAuth
- **GET** `/api/v1/asana/callback` - Callback de Asana para guardar el token

### Sincronización de Proyectos

- **POST** `/api/v1/projects/:projectId/asana-sync` - Sincroniza un proyecto con Asana

## Flujo de Uso

1. **Autenticación**: El usuario debe autenticarse con Asana usando el endpoint OAuth
2. **Sincronización**: Una vez autenticado, puede sincronizar proyectos usando el endpoint de sincronización
3. **Gestión de Tokens**: Los tokens se almacenan encriptados en la base de datos

## Seguridad

- Los tokens de Asana se almacenan encriptados usando AES-256-CBC
- La clave de encriptación se configura mediante `ASANA_TOKEN_SECRET`
- Los tokens expirados son detectados automáticamente y requieren renovación

## Manejo de Errores

- **403**: Token expirado - El usuario debe renovar su sesión de Asana
- **400**: Token no encontrado - El usuario debe autenticarse primero con Asana
- **404**: Proyecto no encontrado
- **403**: Sin permisos para el proyecto

## Base de Datos

El sistema ya incluye:

- ✅ Campo `projectGid` en el modelo Project (ya existía)
- ✅ Tabla `asana_tokens` para almacenar tokens encriptados
- ✅ Repositorio de tokens con métodos de encriptación/desencriptación

## Notas Importantes

- Asegúrate de que `ASANA_TOKEN_SECRET` sea una clave segura y única
- En producción, cambia las URLs de redirección por las URLs reales de tu aplicación
- El workspace ID debe ser el workspace donde quieres crear los proyectos
- Los tokens de Asana tienen una duración limitada y pueden necesitar renovación
- El campo `projectGid` ya existe en el modelo Project, no se requiere migración adicional
