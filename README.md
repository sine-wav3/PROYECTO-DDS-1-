# Plataforma web de gestión de tareas con tableros Kanban

Proyecto final de **Desarrollo de Software 1 (750009C)**, Universidad del Valle, sede Tuluá.

Aplicación web para que grupos de trabajo organicen tareas con tableros, listas y tarjetas, con roles y permisos validados en el servidor.

**URL de la aplicación desplegada:** [PEGAR AQUÍ LA URL DE VERCEL]

## Equipo

| Integrante | Rol |
|---|---|
| Santiago Serrano Morales | Director del proyecto / Frontend |
| Nicolás Cardona García | Backend |
| Daniela Franco Ibarra | Analista de requisitos / Backend / QA y documentación |
| Laura Sofía Echeverry González | Frontend |

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend y backend | Next.js (App Router, Server Actions) con TypeScript |
| Base de datos | PostgreSQL en Supabase |
| Autenticación | Supabase Auth (contraseñas cifradas) |
| Despliegue | Vercel |

La justificación completa está en [docs/02-arquitectura.md](docs/02-arquitectura.md).

## Instalación local

1. Clona el repositorio e instala dependencias:
   ```bash
   git clone [URL DEL REPOSITORIO]
   cd nextjs-mipagina
   npm install
   ```
2. Crea un archivo `.env.local` en la raíz con:
   ```
   NEXT_PUBLIC_SUPABASE_URL=TU_URL_DE_SUPABASE
   NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
   ```
3. En el SQL Editor de Supabase, ejecuta los scripts de la carpeta `supabase/`.
4. Inicia el servidor: `npm run dev` y abre http://localhost:3000.

## Documentación

Todo está en la carpeta [docs/](docs/README.md): requisitos, arquitectura, base de datos, pruebas, manual de usuario y despliegue.