# Configuración de Webhooks de Asana

## Descripción

Este documento explica cómo configurar y usar los webhooks de Asana para recibir notificaciones en tiempo real cuando ocurren eventos en proyectos.

## Problema del Error 404

El error que estás viendo:

```
Error al crear webhook de Asana: Error: Error al crear webhook en Asana: The remote server which is intended to receive the webhook responded with an incorrect status code: 404
```

Ocurre porque Asana intenta hacer una petición de prueba a la URL del webhook antes de crearlo, y está recibiendo un 404.

## Problema del Error 400

El error que estás viendo:

```
Error al crear webhook de Asana: Error: Error al crear webhook en Asana: The remote server which is intended to receive the webhook responded with an incorrect status code: 400
```

Ocurre porque Asana está enviando una petición de prueba al webhook y está recibiendo un código de respuesta 400 (Bad Request). Esto significa que:

✅ **La URL es accesible** (ya no es 404)  
❌ **El endpoint no está manejando correctamente la petición de prueba**

## Problema del Handshake Secret

El error que estás viendo:

```
The remote server which is intended to receive the webhook did not respond with the handshake secret.
```

Ocurre porque Asana implementa un **handshake secret** para verificar que el endpoint es correcto. Cuando Asana crea un webhook:

1. **Envía una petición de prueba** con el header `X-Hook-Secret`
2. **Espera que el endpoint responda** con el mismo secret en el header `X-Hook-Secret`
3. **Solo entonces crea el webhook** si la verificación es exitosa

### Flujo del Handshake

```
Asana → POST /webhooks/asana
Headers: { "X-Hook-Secret": "abc123" }
Body: {}

Tu Servidor → Response 200
Headers: { "X-Hook-Secret": "abc123" }
Body: { "message": "Handshake completado" }
```

## ✅ Solución Implementada

El endpoint ahora maneja automáticamente:

✅ **Detección del handshake secret**  
✅ **Respuesta con el mismo secret**  
✅ **Verificación de seguridad**  
✅ **Logging detallado**

### Logs Esperados

Cuando crees un webhook, deberías ver:

```
📥 Webhook recibido de Asana
Headers: { "x-hook-secret": "5f02743653df26e43218b58a7e47c8dd", ... }
Body: {}
🤝 Petición de handshake de Asana detectada
🤝 Respondiendo al handshake de Asana con secret: 5f02743653df26e43218b58a7e47c8dd
```

### Prueba Exitosa

El handshake ha sido probado exitosamente:

```powershell
Invoke-WebRequest -Uri "http://localhost:3333/webhooks/asana" -Method POST -Headers @{"Content-Type"="application/json"; "X-Hook-Secret"="test-secret-123"} -Body "{}"

# Resultado:
# StatusCode: 200
# Headers: { "x-hook-secret": "test-secret-123" }
# Content: {"message":"Handshake completado exitosamente","status":"ok"}
```

## Solución

### 1. Configurar la Variable de Entorno

Agrega la siguiente línea a tu archivo `.env`:

```env
ASANA_WEBHOOK_LISTENER=https://tu-dominio.com/webhooks/asana
```

**Importante:**

- Reemplaza `tu-dominio.com` con tu dominio real
- La URL debe ser accesible públicamente desde internet
- Asana no puede acceder a `localhost` o `127.0.0.1`

### 2. Para Desarrollo Local

Si estás desarrollando localmente, usa **ngrok** para crear un túnel público:

#### Instalar ngrok:

```bash
npm install -g ngrok
# o descargar desde https://ngrok.com/
```

#### Crear túnel:

```bash
ngrok http 3333
```

#### Configurar la variable de entorno:

```env
ASANA_WEBHOOK_LISTENER=https://tu-tunnel.ngrok.io/webhooks/asana
```

### 3. Verificar la Configuración

Ejecuta el script de verificación:

```bash
node scripts/check-webhook-config.js
```

### 4. Probar el Endpoint Localmente

Ejecuta el script de pruebas para verificar que el endpoint funciona:

```bash
node scripts/test-webhook-endpoint.js
```

### 5. Verificar los Logs del Servidor

Cuando intentes crear el webhook, revisa los logs del servidor. Deberías ver algo como:

```
📥 Webhook recibido de Asana
Headers: { ... }
Body: { ... }
🧪 Petición de prueba de Asana detectada
✅ Respondiendo a petición de prueba de Asana
```

### 6. Si el Problema Persiste

Si sigues recibiendo error 400, prueba manualmente:

```bash
# Probar con curl
curl -X POST https://tu-tunnel.ngrok.io/webhooks/asana \
  -H "Content-Type: application/json" \
  -d '{}'

# Debería responder con:
# {
#   "message": "Webhook endpoint está funcionando correctamente",
#   "status": "ok",
#   "timestamp": "2024-01-15T..."
# }
```

## Endpoints Disponibles

### Crear Webhook

```
POST /api/v1/asana/projects/{projectId}/webhooks
```

### Recibir Webhooks (Asana)

```
POST /webhooks/asana
```

### Probar Webhook Listener

```
GET /webhooks/asana/test
```

### Consultar Logs

```
GET /api/v1/asana/logs?projectId={projectId}
```

## Flujo de Trabajo

1. **Configurar la variable de entorno** con una URL pública
2. **Probar el endpoint** con el script de verificación
3. **Crear el webhook** usando el endpoint de la API
4. **Verificar los logs** para confirmar que funciona

## Troubleshooting

### Error 404 al crear webhook

- ✅ Verifica que `ASANA_WEBHOOK_LISTENER` esté configurada
- ✅ Asegúrate de que la URL sea accesible públicamente
- ✅ Prueba el endpoint manualmente antes de crear el webhook

### Error 400 al crear webhook

- ✅ Verifica que el endpoint responda correctamente a peticiones vacías
- ✅ Revisa los logs del servidor para ver qué está recibiendo
- ✅ Ejecuta `node scripts/test-webhook-endpoint.js` para probar localmente
- ✅ Asegúrate de que el endpoint maneje peticiones de prueba de Asana

### Error de permisos

- ✅ Verifica que el proyecto tenga un `projectGid` asociado
- ✅ Asegúrate de que el usuario tenga permisos sobre el proyecto

### Error de token

- ✅ Verifica que el usuario tenga un token válido de Asana
- ✅ Refresca la autenticación de Asana si es necesario

### Error de handshake secret

- ✅ Verifica que el endpoint responda con el header `X-Hook-Secret`
- ✅ Revisa los logs para confirmar que se detecta el handshake
- ✅ Asegúrate de que el endpoint esté funcionando correctamente
- ✅ Ejecuta `node scripts/test-webhook-endpoint.js` para probar el handshake

## Variables de Entorno Requeridas

```env
# Configuración de Asana
ASANA_CLIENT_ID=tu_client_id
ASANA_CLIENT_SECRET=tu_client_secret
ASANA_REDIRECT_URI=tu_redirect_uri
ASANA_WORKSPACE_ID=tu_workspace_id
ASANA_TOKEN_SECRET=tu_token_secret

# URL del webhook (NUEVA)
ASANA_WEBHOOK_LISTENER=https://tu-dominio.com/webhooks/asana
```

## Notas Importantes

1. **URL Pública**: Asana debe poder acceder a la URL del webhook desde internet
2. **HTTPS Recomendado**: Para producción, usa HTTPS
3. **Respuesta 200**: El endpoint debe responder con código 200 para que Asana considere el webhook válido
4. **Timeout**: Asana tiene un timeout de 10 segundos para las peticiones de prueba
5. **Reintentos**: Asana reintentará las peticiones fallidas automáticamente

## Ejemplo de Uso Completo

```bash
# 1. Configurar ngrok (desarrollo)
ngrok http 3333

# 2. Actualizar .env con la URL de ngrok
echo "ASANA_WEBHOOK_LISTENER=https://abc123.ngrok.io/webhooks/asana" >> .env

# 3. Verificar configuración
node scripts/check-webhook-config.js

# 4. Probar endpoint
curl http://localhost:3333/webhooks/asana/test

# 5. Crear webhook
curl -X POST http://localhost:3333/api/v1/asana/projects/1/webhooks \
  -H "Authorization: Bearer tu_token" \
  -H "Content-Type: application/json"

# 6. Verificar logs
curl "http://localhost:3333/api/v1/asana/logs?projectId=1" \
  -H "Authorization: Bearer tu_token"
```

## Resumen de la Implementación

### ✅ Problemas Resueltos

1. **Error 404**: URL no accesible → Solucionado con ngrok
2. **Error 400**: Endpoint no manejaba peticiones de prueba → Solucionado con detección de pruebas
3. **Error Handshake Secret**: Endpoint no respondía con el secret → **SOLUCIONADO** ✅

### 🔧 Componentes Implementados

1. **WebhookListenerController**: Maneja todos los tipos de peticiones de Asana
2. **Handshake Secret**: Respuesta automática con el secret de verificación
3. **Detección de Pruebas**: Manejo especial para peticiones de prueba
4. **Logging Detallado**: Para diagnóstico y debugging
5. **Scripts de Prueba**: Para verificar el funcionamiento

### 📋 Próximos Pasos

1. **Crear el webhook** usando el endpoint de la API
2. **Verificar los logs** para confirmar el handshake exitoso
3. **Probar eventos reales** de Asana
4. **Monitorear los logs** de eventos recibidos

### 🎯 Estado Actual

✅ **Endpoint funcionando**  
✅ **Handshake implementado**  
✅ **Pruebas exitosas**  
✅ **Documentación completa**

**El sistema está listo para recibir webhooks de Asana.**
