# 05. Pruebas y permisos

## Estrategia

Usar un tablero de prueba, cuatro cuentas (administrador, miembro, observador y externo), datos sintÃ©ticos y una instancia autorizada. Verificar interfaz, acciones y persistencia. Registrar fecha, resultado real y evidencia sin credenciales. No confundir inspecciÃ³n estÃ¡tica con ejecuciÃ³n.

## Matriz de autorizaciÃ³n esperada

| OperaciÃ³n | Admin | Miembro | Observador | Externo |
|---|---|---|---|---|
| Consultar tablero y filtros | SÃ­ | SÃ­ | SÃ­ | No |
| Renombrar/archivar tablero y gestionar listas/WIP | SÃ­ | No | No | No |
| Gestionar miembros | SÃ­ | No | No | No |
| Crear/editar/mover tarjetas | SÃ­ | SÃ­ | No | No |
| Asignar responsables y checklist | SÃ­ | SÃ­ | No | No |
| Crear etiquetas | SÃ­ | SÃ­ | No | No |
| Editar/eliminar etiquetas del tablero | SÃ­ | No | No | No |
| Asociar etiquetas y comentar | SÃ­ | SÃ­ | No | No |
| Leer historial | SÃ­ | SÃ­ | SÃ­ | No |
| Escribir historial directamente | No | No | No | No |

Crear un tablero propio requiere sesiÃ³n, no un rol previo. La matriz describe permisos previstos; comprobar RLS remota y variantes de acciones. La salida voluntaria de un miembro depende de la acciÃ³n utilizada.

## Matriz original de 48 casos

Se conserva la lÃ­nea base de la documentaciÃ³n anterior: 25 aprobados previamente y 23 pendientes. Las nuevas pruebas de interfaz se registran aparte para no afirmar que se repitieron todos los casos compuestos. No se adjuntan capturas.

| Caso | Issue / nombre | Procedimiento | Esperado | Estado previo |
|---|---|---|---|---|
| PF-001 | #4  â€”  Perfil automÃ¡tico | Registrar cuenta nueva y consultar usuario por su ID. | Perfil creado con nombre y correo. | PENDIENTE |
| PF-002 | #4  â€”  Correo Ãºnico | Intentar registrar correo repetido y variante de mayÃºsculas. | Duplicado rechazado. | PENDIENTE |
| PF-003 | #4  â€”  WIP nullable | Crear lista sin lÃ­mite y consultar wip_limite. | Valor NULL. | APROBADO PREVIO |
| PF-004 | #4  â€”  Posiciones numÃ©ricas | Cambiar posiciones de lista y tarjeta; ordenar por posicion. | Orden refleja valores numÃ©ricos. | APROBADO PREVIO |
| PF-005 | #4  â€”  Archivado booleano | Crear y archivar tarjeta; consultar estado_archivo. | false cambia a true. | PENDIENTE |
| PF-006 | #5  â€”  Miembro autorizado | Consultar is_board_member con cuenta miembro. | true. | APROBADO PREVIO |
| PF-007 | #5  â€”  Usuario externo | Consultar is_board_member en tablero privado ajeno. | false. | APROBADO PREVIO |
| PF-008 | #5  â€”  Rol de tablero | Consultar board_role con miembro, administrador y externo. | Rol correcto o NULL. | APROBADO PREVIO |
| PF-009 | #8  â€”  Crear tablero | Crear tablero de prueba y consultar membresÃ­a del creador. | Tablero activo y creador administrador. | APROBADO PREVIO |
| PF-010 | #8  â€”  Renombrar tablero | Cambiar nombre como administrador. | Nombre actualizado. | APROBADO PREVIO |
| PF-011 | #8  â€”  Archivar tablero | Archivar tablero y consultar estado. | Archivado, sin eliminaciÃ³n fÃ­sica. | APROBADO PREVIO |
| PF-012 | #8  â€”  Listar tableros | Abrir listado con sesiÃ³n iniciada. | Solo tableros activos accesibles. | APROBADO PREVIO |
| PF-013 | #9  â€”  Invitar miembro | Ingresar correo registrado y rol; consultar miembro_tablero. | MembresÃ­a con rol elegido. | PENDIENTE |
| PF-014 | #9  â€”  Cambiar rol | Cambiar miembro a observador. | Rol actualizado. | PENDIENTE |
| PF-015 | #9  â€”  Quitar miembro | Retirar miembro con asignaciones y consultar responsable. | MembresÃ­a y asignaciones del tablero eliminadas. | PENDIENTE |
| PF-016 | #9  â€”  Ãšltimo administrador | Intentar retirar o degradar al Ãºnico administrador. | OperaciÃ³n rechazada. | PENDIENTE |
| PF-017 | #12  â€”  Crear lista | Crear lista con nombre vÃ¡lido. | Lista activa y posiciÃ³n inicial. | APROBADO PREVIO |
| PF-018 | #12  â€”  Renombrar lista | Cambiar nombre de lista. | Nombre actualizado. | APROBADO PREVIO |
| PF-019 | #12  â€”  Reordenar lista | Cambiar posiciÃ³n de lista y consultar orden. | Nuevo orden visible. | APROBADO PREVIO |
| PF-020 | #12  â€”  Configurar WIP | Establecer 3 y quitar lÃ­mite. | 3 y luego NULL. | PENDIENTE |
| PF-021 | #12  â€”  Archivar lista | Archivar lista y consultar listado activo. | Estado archivado y lista oculta. | APROBADO PREVIO |
| PF-022 | #13  â€”  Crear tarjeta | Intentar tÃ­tulo vacÃ­o y luego tÃ­tulo vÃ¡lido. | VacÃ­o rechazado; vÃ¡lida creada. | PENDIENTE |
| PF-023 | #13  â€”  Editar tarjeta | Cambiar tÃ­tulo y descripciÃ³n. | Valores actualizados. | PENDIENTE |
| PF-024 | #13  â€”  Archivar tarjeta | Archivar tarjeta activa. | estado_archivo true; desaparece del tablero activo. | PENDIENTE |
| PF-025 | #13  â€”  Tablero completo | Ejecutar obtenerTableroCompleto con varias listas y tarjetas. | Consulta anidada devuelve datos activos ordenados. | PENDIENTE |
| PF-026 | #14  â€”  Mover tarjeta | Ejecutar move_card hacia lista con espacio. | Lista y posiciÃ³n actualizadas. | APROBADO PREVIO |
| PF-027 | #14  â€”  Reordenar en lista llena | Ejecutar move_card dentro de lista al lÃ­mite. | PosiciÃ³n cambia sin aumentar ocupaciÃ³n. | APROBADO PREVIO |
| PF-028 | #14  â€”  Rechazo por WIP | Intentar mover cuarta tarjeta a lista con lÃ­mite 3. | WIP_LIMIT_EXCEEDED; datos originales intactos. | APROBADO PREVIO |
| PF-029 | #14  â€”  Movimiento externo | Ejecutar RPC con cuenta externa. | Rechazo; tarjeta intacta. | APROBADO PREVIO |
| PF-030 | #18  â€”  Asignar responsable | Asignar miembro y luego usuario externo. | Miembro permitido; externo rechazado. | PENDIENTE |
| PF-031 | #18  â€”  Quitar responsable | Eliminar asignaciÃ³n existente. | Solo se elimina la relaciÃ³n. | PENDIENTE |
| PF-032 | #18  â€”  Vencimiento | Definir fecha, cambiarla y quitarla. | Fecha correcta y luego NULL. | PENDIENTE |
| PF-033 | #19  â€”  Crear etiqueta | Crear Backend con color #2563eb. | Etiqueta asociada al tablero. | APROBADO PREVIO |
| PF-034 | #19  â€”  Editar etiqueta | Renombrar Urgente a Prioridad alta y cambiar color. | Nombre y color actualizados. | APROBADO PREVIO |
| PF-035 | #19  â€”  Eliminar etiqueta | Eliminar Base de datos. | Etiqueta ausente. | APROBADO PREVIO |
| PF-036 | #19  â€”  Asociar y retirar etiqueta | Agregar Backend a tarjeta y retirarla. | RelaciÃ³n creada y eliminada; etiqueta permanece. | APROBADO PREVIO |
| PF-037 | #19  â€”  CRUD checklist | Crear, editar y eliminar tareas. | Cambios en elemento_verf. | APROBADO PREVIO |
| PF-038 | #19  â€”  Progreso checklist | Crear cuatro tareas, completar dos y reabrir una. | 50% y luego 25%. | PENDIENTE |
| PF-039 | #20  â€”  Agregar comentario | Publicar comentario con cuenta editora. | Contenido, autor y fecha almacenados. | PENDIENTE |
| PF-040 | #20  â€”  Listar comentarios | Consultar tarjeta con varios comentarios. | Autor y fecha en orden cronolÃ³gico. | PENDIENTE |
| PF-041 | #24  â€”  Registro automÃ¡tico integrado | Ejecutar cambios de todos los mÃ³dulos y consultar historial. | Eventos correctos sin duplicados injustificados. | PENDIENTE |
| PF-042 | #24  â€”  PaginaciÃ³n | Consultar tablero con 11 registros. | 10 en primera pÃ¡gina y 1 en segunda. | APROBADO PREVIO |
| PF-043 | #24  â€”  OperaciÃ³n rechazada | Mover tarjeta hacia lista llena y comparar historial. | No aparece evento de movimiento nuevo. | APROBADO PREVIO |
| PF-044 | #24  â€”  Seguridad historial | Consultar como miembro y externo; comprobar privilegios de escritura. | Miembro lee; externo no; escritura directa denegada. | APROBADO PREVIO |
| PF-045 | #25  â€”  Texto | Buscar tÃ©rmino en tÃ­tulo y descripciÃ³n con variantes de mayÃºsculas. | Coincidencias sin distinguir mayÃºsculas. | PENDIENTE |
| PF-046 | #25  â€”  Responsable | Filtrar por miembro asignado. | Solo tarjetas asignadas. | PENDIENTE |
| PF-047 | #25  â€”  Etiqueta | Filtrar por etiqueta existente. | Solo tarjetas asociadas. | PENDIENTE |
| PF-048 | #25  â€”  Filtros combinados | Combinar texto, responsable, etiqueta y rango de fechas. | IntersecciÃ³n de condiciones. | PENDIENTE |

## Verificaciones posteriores comunicadas

| Issue | Comprobaciones | Resultado reportado |
|---|---|---|
| #6 | Login, error de credenciales, sesiÃ³n, logout y protecciÃ³n de rutas (7) | 7/7 |
| #22 | Selector de responsables (8) y verificaciÃ³n final de chips/avatares (8) | 16/16 |
| #26 | BÃºsqueda, debounce, filtros, fechas, limpieza, WIP, arrastre y observador (18) | 18/18 |
| CompilaciÃ³n | TypeScript y build | Exitosos segÃºn confirmaciÃ³n del usuario |

Las pruebas #22 y #26 aportan evidencia funcional adicional para responsables y bÃºsqueda, pero no certifican los casos negativos o compuestos de la matriz original. Los conteos de las dos suites no deben sumarse como casos Ãºnicos de backend.

### Detalle #22

- UI22-01: SecciÃ³n visible â€” aprobado reportado.
- UI22-02: Miembros disponibles â€” aprobado reportado.
- UI22-03: Asignar â€” aprobado reportado.
- UI22-04: Avatar y nombre â€” aprobado reportado.
- UI22-05: Excluir asignado del selector â€” aprobado reportado.
- UI22-06: Quitar â€” aprobado reportado.
- UI22-07: Reincorporar al selector â€” aprobado reportado.
- UI22-08: Persistencia al recargar â€” aprobado reportado.
- UI22-09: Chips visibles â€” aprobado reportado.
- UI22-10: Colores coinciden â€” aprobado reportado.
- UI22-11: Iniciales â€” aprobado reportado.
- UI22-12: MÃºltiples etiquetas y responsables â€” aprobado reportado.
- UI22-13: CRUD de etiquetas â€” aprobado reportado.
- UI22-14: Cambios al volver al tablero â€” aprobado reportado.
- UI22-15: Arrastre operativo â€” aprobado reportado.
- UI22-16: WIP operativo â€” aprobado reportado.

### Detalle #26

- UI26-01: Buscador visible â€” aprobado reportado.
- UI26-02: TÃ­tulo â€” aprobado reportado.
- UI26-03: DescripciÃ³n â€” aprobado reportado.
- UI26-04: Debounce 350 ms â€” aprobado reportado.
- UI26-05: Opciones de miembros â€” aprobado reportado.
- UI26-06: Filtro responsable â€” aprobado reportado.
- UI26-07: Opciones etiquetas â€” aprobado reportado.
- UI26-08: Filtro etiqueta â€” aprobado reportado.
- UI26-09: Rango de fechas â€” aprobado reportado.
- UI26-10: Vencidas â€” aprobado reportado.
- UI26-11: CombinaciÃ³n â€” aprobado reportado.
- UI26-12: Rango invÃ¡lido â€” aprobado reportado.
- UI26-13: Sin coincidencias â€” aprobado reportado.
- UI26-14: Limpiar â€” aprobado reportado.
- UI26-15: WIP real â€” aprobado reportado.
- UI26-16: Arrastre bloqueado â€” aprobado reportado.
- UI26-17: Arrastre restaurado â€” aprobado reportado.
- UI26-18: Observador puede filtrar â€” aprobado reportado.

## Prueba SQL de permisos

En SQL Editor, sustituir los UUID por cuentas y tableros de prueba. No usar la sesiÃ³n privilegiada como prueba de RLS.

```sql
begin;
select set_config('request.jwt.claim.sub','UUID_USUARIO',true);
set local role authenticated;
select public.is_board_member('UUID_TABLERO'::uuid),
       public.board_role('UUID_TABLERO'::uuid);
select count(*) from public.historial_acciones
where id_tablero='UUID_TABLERO'::uuid;
rollback;
```

Repetir para cada rol. Externo debe devolver false/null y cero registros. Para comprobar permisos de escritura:

```sql
select has_table_privilege('authenticated','public.historial_acciones','INSERT') as insertar,
       has_table_privilege('authenticated','public.historial_acciones','UPDATE') as editar,
       has_table_privilege('authenticated','public.historial_acciones','DELETE') as borrar;
```

Esperado: false en los tres. Comprobar tambiÃ©n TRUNCATE y EXECUTE del helper. Verificar que un movimiento rechazado no cambie posiciÃ³n ni genere historial. Para WIP concurrente, realizar dos solicitudes independientes contra una lista con un Ãºnico cupo y verificar que solo una prospere; pendiente de evidencia especÃ­fica.

## Registro de nueva ejecuciÃ³n

| Caso | Fecha | Rol | Resultado real | Estado | Evidencia |
|---|---|---|---|---|---|
| PF-___ | Por registrar | Por registrar | Por registrar | Pendiente | Por adjuntar |