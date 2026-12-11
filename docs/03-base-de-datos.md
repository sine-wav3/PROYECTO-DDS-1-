# 03. Base de datos

## Modelo lÃ³gico

PostgreSQL en Supabase. El modelo siguiente resume las relaciones documentadas durante el desarrollo y utilizadas por el cÃ³digo final. No sustituye el DDL original.

```mermaid
erDiagram
 USUARIO ||--o{ MIEMBRO_TABLERO : pertenece
 TABLERO ||--o{ MIEMBRO_TABLERO : contiene
 TABLERO ||--o{ LISTA : contiene
 LISTA ||--o{ TARJETA : contiene
 TABLERO ||--o{ ETIQUETA : define
 TARJETA ||--o{ TARJETA_ETIQUETA : tiene
 ETIQUETA ||--o{ TARJETA_ETIQUETA : clasifica
 TARJETA ||--o{ RESPONSABLE : asigna
 USUARIO ||--o{ RESPONSABLE : recibe
 TARJETA ||--o{ ELEMENTO_VERF : contiene
 TARJETA ||--o{ COMENTARIO : recibe
 USUARIO ||--o{ COMENTARIO : escribe
 TABLERO ||--o{ HISTORIAL_ACCIONES : registra
```

| Tabla | Clave y campos relevantes |
|---|---|
| `usuario` | `id_usuario`, `nombre`, `correo`; perfil vinculado a Auth. |
| `tablero` | `id_tablero`, `nombre`, `estado`, `creado_en`. |
| `miembro_tablero` | PK compuesta `id_usuario,id_tablero`; `rol`. |
| `lista` | `id_lista`, `id_tablero`, `nombre`, `posicion`, `wip_limite`, `estado`. |
| `tarjeta` | `id_tarjeta`, `id_lista`, `titulo`, `descripcion`, `fecha_vencimiento`, `posicion`, `estado_archivo`, `estado_completado`. |
| `responsable` | AsociaciÃ³n usuarioâ€“tarjeta. |
| `etiqueta` | `id_etiqueta`, `id_tablero`, `nombre`, `color`. |
| `tarjeta_etiqueta` | PK compuesta `id_tarjeta,id_etiqueta`. |
| `elemento_verf` | `id_elemento`, `id_tarjeta`, `descripcion`, `estado`. |
| `comentario` | `id_comentario`, `id_tarjeta`, `id_usuario`, `contenido`, `fecha_publicacion`. |
| `historial_acciones` | `id_registro`, `id_tablero`, `id_usuario`, `id_tarjeta` opcional, `tipo_accion`, `descripcion_accion`, `fecha`. |

## Integridad

- `rol_tablero`: administrador, miembro, observador.
- `estado_registro`: activo/archivado; tarjetas usan booleanos de archivo y completado.
- `estado_elemento`: pendiente/completado.
- PosiciÃ³n numÃ©rica no negativa; WIP nulo o entero positivo.
- Ãndice Ãºnico `uq_usuario_correo` sobre `lower(correo)` reportado en la revisiÃ³n previa.
- Etiquetas Ãºnicas por tablero y nombre, color hexadecimal; asociaciÃ³n limitada al mismo tablero.
- El checklist no equivale automÃ¡ticamente al estado completado de la tarjeta.

## Funciones y triggers

| FunciÃ³n o trigger | PropÃ³sito |
|---|---|
| `is_board_member`, `board_role` | Consultar membresÃ­a y rol del usuario actual. |
| `es_miembro`, `rol_en_tablero`, `es_administrador`, `puede_editar` | Helpers de autorizaciÃ³n. |
| `fn_crear_usuario_publico`, `trg_auth_usuario_creado` | Crear perfil tras registro Auth. |
| `fn_creador_como_admin`, `trg_tablero_creador_admin` | Asignar rol administrador al creador. |
| `fn_validar_wip`, `trg_tarjeta_wip` | Validar capacidad al insertar/mover; bloquear lista destino y excluir tarjeta actual, segÃºn definiciÃ³n previamente revisada. |
| `move_card` | RPC transaccional desarrollada y probada previamente; no invocada por el Kanban final. |
| `fn_limpiar_responsables`, `fn_proteger_ultimo_admin` | Limpiar asignaciones y proteger Ãºltimo administrador. |
| `fn_responsable_es_miembro` | Impedir asignaciones externas. |
| `logActivity` | Helper de auditorÃ­a con ejecuciÃ³n restringida. |
| `fn_historial_*`, `fn_hist_*` | AuditorÃ­a de tablero, listas, tarjetas, etiquetas, checklist, miembros, responsables y comentarios. |

## RLS

La autorizaciÃ³n debe estar activa en las tablas pÃºblicas. Lectura por membresÃ­a, ediciÃ³n segÃºn rol y gestiÃ³n administrativa restringida. La escritura directa del historial fue revocada durante el desarrollo; los triggers autorizados generan registros. No desactivar RLS para resolver errores de interfaz.

## Consultas de diagnÃ³stico (solo lectura)

```sql
select tablename, rowsecurity from pg_tables where schemaname='public';
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies where schemaname='public' order by tablename, policyname;
select routine_name from information_schema.routines
where routine_schema='public' order by routine_name;
select event_object_table, trigger_name, event_manipulation
from information_schema.triggers where trigger_schema in ('public','auth')
order by event_object_table, trigger_name;
```

```sql
select l.id_lista, l.nombre, l.wip_limite,
 count(t.id_tarjeta) filter (where not t.estado_archivo) as ocupacion
from public.lista l left join public.tarjeta t on t.id_lista=l.id_lista
where l.estado='activo' group by l.id_lista,l.nombre,l.wip_limite;
```

## Reproducibilidad

El ZIP final no contiene `supabase/` ni migraciones SQL. Los 32 procedimientos/funciones pÃºblicas y 17 triggers fueron reportados en una revisiÃ³n anterior, no recontados contra una instancia actual. Incorporar el SQL original del equipo en orden de dependencias: tipos, tablas, restricciones, funciones, polÃ­ticas, triggers y permisos; separar cambios de enum antes de usarlos. No ejecutar scripts destructivos sobre la instancia compartida.