# 02. Arquitectura

## Vista general

```mermaid
flowchart LR
  U[Navegador] --> N[Next.js App Router]
  N --> C[Componentes React]
  C --> A[Server Actions]
  N --> S[Cliente Supabase SSR]
  A --> S
  S --> AU[Supabase Auth]
  S --> DB[(PostgreSQL)]
  DB --> R[RLS y triggers]
```

La aplicaciÃ³n combina renderizado de servidor para consultas iniciales y componentes cliente para interacciÃ³n. No existe un backend REST separado: las Server Actions son la capa de aplicaciÃ³n y Supabase proporciona acceso a datos y autenticaciÃ³n.

## OrganizaciÃ³n

| Ruta | Responsabilidad |
|---|---|
| `app/(auth)/` | Login, registro, recuperaciÃ³n y actualizaciÃ³n de contraseÃ±a. |
| `app/auth/callback/route.ts` | Intercambio del cÃ³digo de autenticaciÃ³n por sesiÃ³n. |
| `app/(app)/layout.tsx` | Marco privado y navegaciÃ³n. |
| `app/(app)/tableros/` | Dashboard y operaciones de tableros. |
| `app/(app)/tableros/[id]/` | Kanban, listas, miembros, filtros, etiquetas e historial. |
| `app/(app)/tableros/[id]/tarjetas/[idTarjeta]/` | Detalle, responsables, checklist y comentarios. |
| `app/(app)/tableros/_acciones/` | Acciones compartidas de dominio. |
| `app/components/ui/` | BotÃ³n, input, modal, spinner, toast y estado vacÃ­o. |
| `utils/permisos.ts` | Roles, UUID, mensajes y revalidaciÃ³n. |
| `utils/supabase/` | Clientes SSR/navegador y renovaciÃ³n de sesiÃ³n. |
| `proxy.ts` | IntercepciÃ³n de solicitudes y protecciÃ³n de rutas. |

## Flujos principales

### SesiÃ³n

El proxy usa `updateSession` y `auth.getUser()`. Las rutas pÃºblicas incluyen login, registro, recuperaciÃ³n, actualizaciÃ³n de contraseÃ±a y auth. Las privadas redirigen a login si no existe usuario. El cliente SSR usa cookies y la clave anon, de modo que las consultas se ejecutan bajo el contexto del usuario.

### Carga de tablero

`[id]/page.tsx` comprueba sesiÃ³n y tablero activo, obtiene `board_role`, carga listas, miembros y etiquetas en paralelo y consulta tarjetas activas con relaciones anidadas de responsables y etiquetas. Normaliza las relaciones antes de pasarlas a `TableroKanban`. La funciÃ³n alternativa `obtenerTableroCompleto` existe, pero no es la que usa esta pÃ¡gina.

### Movimiento

```mermaid
sequenceDiagram
 participant U as Usuario
 participant K as Kanban
 participant A as actions.ts
 participant D as PostgreSQL
 U->>K: Arrastrar tarjeta
 K->>K: ActualizaciÃ³n optimista
 K->>A: moverTarjeta(datos)
 A->>D: Validar rol, listas y WIP
 A->>D: UPDATE tarjeta
 D-->>A: Resultado o rechazo
 A-->>K: Resultado
 K->>K: Confirmar o restaurar y notificar
```

La interfaz final importa `moverTarjeta` de `[id]/actions.ts`, no la variante `_acciones/mover.ts` ni directamente la RPC `move_card`. La protecciÃ³n concurrente depende del trigger WIP instalado en PostgreSQL.

### Filtros

`filtros.tsx` conserva entradas controladas, espera 350 ms, llama `buscarTarjetas` y entrega IDs al Kanban. Cancela temporizadores e ignora respuestas obsoletas. `tarjetasVisibles` no sustituye al arreglo completo: WIP se calcula sobre todas las tarjetas. El arrastre se bloquea mientras hay filtros. La clave serializada del tablero puede reiniciar filtros al remontarse el componente.

## Decisiones y lÃ­mites

La configuraciÃ³n final del ZIP tiene `cacheComponents: false` y `partialPrefetching: false`. No se acredita infraestructura de tiempo real ni despliegue activo. Hay acciones duplicadas en mÃ³dulos locales y compartidos; revisar sus consumidores antes de consolidarlas.