# 07. Despliegue

## Resumen

| Dato | Valor |
|---|---|
| Plataforma de despliegue | Vercel |
| Base de datos y autenticación | Supabase (PostgreSQL + Auth) |
| URL pública | `[PEGAR AQUÍ LA URL DE VERCEL]` |
| Estado | `[Pendiente / Desplegado el AAAA-MM-DD]` |

## 1. Requisitos

- Node.js compatible con Next.js 16 (recomendado **20.9 o superior**).
- npm y Git.
- Un proyecto de Supabase al que el equipo tenga acceso.

El repositorio incluye los scripts `dev`, `build`, `start` y `lint`. Se usa `package-lock.json` para instalar versiones reproducibles.

## 2. Preparar Supabase

1. Crea o selecciona el proyecto de Supabase.
2. En el **SQL Editor**, ejecuta los scripts de la carpeta [`/supabase`](../supabase) y el script con las tablas, tipos y triggers base del equipo.
3. Confirma que existen las tablas, los tipos, las funciones y los triggers, y que RLS está activo donde corresponde.
4. En **Authentication → Providers → Email**, habilita el acceso por correo y contraseña. Configura la confirmación de correo y la recuperación de contraseña según el entorno.

> El repositorio no incluye migraciones automáticas. Con solo clonarlo **no se puede inicializar una base vacía**: es necesario ejecutar los scripts SQL a mano, en este orden: esquema base, funciones de miembros y triggers de historial.

## 3. Variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_ANON
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

| Variable | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Requerida por los clientes de Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Requerida por los clientes de Supabase |
| `NEXT_PUBLIC_SITE_URL` | Destino del enlace de recuperación de contraseña (por defecto, `localhost`) |

Reglas de seguridad:

- **No** uses la clave `service_role` en variables públicas.
- **No** subas `.env.local` al repositorio (debe estar en `.gitignore`).

## 4. Ejecución local

```bash
npm ci
npm run dev
```

Para comprobar que el proyecto compila como en producción (con el servidor de desarrollo detenido):

```bash
npx tsc --noEmit
npm run lint
npm run build
npm run start
```

Si falta una dependencia como Sonner o dnd-kit, comprueba que estás en la raíz correcta del proyecto y ejecuta `npm ci`. Ambas están en `package.json`. No borres imports para ocultar el error.

## 5. Publicación en Vercel

1. Importa el repositorio de GitHub en Vercel y selecciona la rama de entrega.
2. Elige el framework **Next.js** y la raíz del proyecto. Usa los comandos de instalación y build por defecto.
3. En **Settings → Environment Variables**, carga las tres variables anteriores. En `NEXT_PUBLIC_SITE_URL` usa la URL HTTPS definitiva de Vercel.
4. En Supabase, entra a **Authentication → URL Configuration**:
   - Define **Site URL** con la URL pública.
   - Agrega la URL pública en **Redirect URLs**, incluyendo `/auth/callback` para la recuperación de contraseña.
5. Despliega y revisa los logs.
6. Prueba en la URL pública: registro, login, logout, recuperación, roles, Kanban, WIP y filtros.

## 6. Verificación en producción

> Completa esta tabla **solo después** de probar en la URL pública. Mientras no se haya hecho, déjala en "Pendiente".

| Prueba | Resultado |
|---|---|
| Registro de usuario | Pendiente |
| Login y logout | Pendiente |
| Recuperación de contraseña | Pendiente |
| Crear tablero y listas | Pendiente |
| Invitar miembro con rol | Pendiente |
| Crear y mover tarjetas | Pendiente |
| Límite WIP | Pendiente |
| Búsqueda y filtros | Pendiente |
| Historial | Pendiente |
| Observador no puede editar | Pendiente |

## 7. Mantenimiento

- Verifica que el build termine sin errores antes de cada despliegue.
- Comprueba que RLS impide el acceso externo y la escritura directa en el historial.
- Conserva los scripts SQL versionados en `/supabase` y prueba los cambios en una base de pruebas antes de aplicarlos en producción.
- Para revertir la aplicación, usa **Deployments** en Vercel y promueve una versión estable anterior. Los cambios en SQL no se revierten solos: requieren su propio script de reversión.

## 8. Problemas frecuentes

| Síntoma | Qué revisar |
|---|---|
| El enlace de recuperación falla | `NEXT_PUBLIC_SITE_URL`, las URLs autorizadas en Supabase y que el enlace no haya expirado |
| Error de variables en producción | Que las tres variables estén cargadas en Vercel y que se haya vuelto a desplegar después de agregarlas |
| El login funciona en local pero no en producción | **Site URL** y **Redirect URLs** en Supabase |
| El build falla por un módulo | Ejecutar `npm ci` en la raíz correcta |