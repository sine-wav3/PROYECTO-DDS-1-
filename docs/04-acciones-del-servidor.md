# 04. Acciones del servidor

Las funciones marcadas con `use server` se ejecutan en el servidor. Las mutaciones suelen recibir estado previo y `FormData` y devolver `{ok:boolean,mensaje:string}`; autenticaciÃ³n usa `{error?,ok?}` o redirecciÃ³n. Las consultas devuelven datos y pueden lanzar errores. No son endpoints REST pÃºblicos.

## CatÃ¡logo de mÃ³dulos

Las rutas de esta tabla son relativas a la raÃ­z del repositorio. Se enumeran las exportaciones reales del ZIP, incluidas variantes no conectadas a la interfaz.

| Archivo | Funciones exportadas |
|---|---|
| `app/(app)/tableros/[id]/actions.ts` | `crearLista`, `listarListas`, `renombrarLista`, `reordenarLista`, `archivarLista`, `configurarWip`, `listarMiembros`, `invitarMiembro`, `cambiarRolMiembro`, `quitarMiembro`, `crearTarjetaRapida`, `moverTarjeta` |
| `app/(app)/tableros/[id]/etiquetas/actions.ts` | `crearEtiqueta`, `listarEtiquetas`, `editarEtiqueta`, `eliminarEtiqueta` |
| `app/(app)/tableros/[id]/historial/actions.ts` | `listarHistorial` |
| `app/(app)/tableros/[id]/tarjetas/[idTarjeta]/actions.ts` | `asociarEtiqueta`, `desasociarEtiqueta`, `listarEtiquetasTarjeta`, `crearElemento`, `listarElementos`, `editarElemento`, `cambiarEstadoElemento`, `eliminarElemento`, `actualizarDetalleTarjeta`, `listarComentarios`, `crearComentario`, `eliminarComentario` |
| `app/(app)/tableros/actions.ts` | `crearTablero`, `renombrarTablero`, `archivarTablero`, `listarTableros` |
| `app/(auth)/actions.ts` | `registrar`, `iniciarSesion`, `recuperarContrasena`, `cerrarSesion`, `actualizarContrasena` |
| `app/(app)/tableros/_acciones/busqueda.ts` | `buscarTarjetas` |
| `app/(app)/tableros/_acciones/comentarios.ts` | `listarComentarios`, `agregarComentario` |
| `app/(app)/tableros/_acciones/miembros.ts` | `listarMiembros`, `invitarMiembro`, `cambiarRolMiembro`, `quitarMiembro` |
| `app/(app)/tableros/_acciones/mover.ts` | `moverTarjeta` |
| `app/(app)/tableros/_acciones/responsables.ts` | `asignarResponsable`, `quitarResponsable`, `definirVencimiento` |
| `app/(app)/tableros/_acciones/tarjetas.ts` | `crearTarjeta`, `editarTarjeta`, `archivarTarjeta`, `marcarCompletada`, `obtenerTableroCompleto` |

## Contratos y validaciones

| OperaciÃ³n | Entradas principales | Resultado / regla |
|---|---|---|
| Registro | nombre, correo, password | Zod: nombre 2â€“80, contraseÃ±a 8â€“72; Auth signUp. |
| Login | correo, password | Auth signInWithPassword; redirecciÃ³n a tableros. |
| RecuperaciÃ³n | correo | Enlace hacia callback y actualizaciÃ³n de contraseÃ±a. |
| Tablero | nombre, id_tablero | Crear/listar; renombrar y archivar por administrador. |
| Lista | id_tablero, id_lista, nombre, posicion, wip_limite | Administrador; WIP vacÃ­o se convierte en null. |
| Miembros | id_tablero, correo o id_usuario, rol | Administrador para gestiÃ³n; variante compartida usa RPC. |
| Tarjeta rÃ¡pida | id_tablero, id_lista, titulo, descripcion | Editor; lista activa y capacidad disponible. |
| Movimiento UI | objeto idTablero, idTarjeta, idListaDestino, nuevaPosicion | Editor; origen/destino del mismo tablero, posiciÃ³n finita no negativa, WIP y UPDATE. |
| Responsable | id_tablero, id_tarjeta, id_usuario | Editor; insertar o quitar asociaciÃ³n. |
| Etiqueta | id_tablero, id_etiqueta, nombre, color | Crear editor; editar/eliminar administrador; color hexadecimal. |
| AsociaciÃ³n | id_tablero, id_tarjeta, id_etiqueta | Editor; etiqueta del mismo tablero. |
| Checklist | id_tablero, id_tarjeta, id_elemento, descripcion, estado | Editor; descripciÃ³n 1â€“200 y estado vÃ¡lido. |
| Detalle | id_tablero, id_tarjeta, titulo, descripcion, fecha_vencimiento | ActualizaciÃ³n del contenido de tarjeta. |
| Comentario | id_tablero, id_tarjeta, contenido o id_comentario | Crear/consultar/eliminar segÃºn acciÃ³n y polÃ­ticas. |
| Historial | idTablero, pagina=1 | MembresÃ­a; 10 registros, total y totalPaginas. |

## BÃºsqueda

```ts
await buscarTarjetas(idTablero, {
  texto: 'RLS',
  idResponsable: idUsuario,
  idEtiqueta: idEtiqueta,
  desde: '2026-12-01',
  hasta: '2026-12-31',
  soloVencidas: false
})
```

Todos los filtros son opcionales. Se intersectan IDs de responsable y etiqueta, se usa `ilike` sobre tÃ­tulo o descripciÃ³n y se restringe a listas activas del tablero y tarjetas no archivadas. Vencidas excluye completadas y usa `hoyColombia()`. La UI valida rango invertido; la acciÃ³n valida formato de fechas, pero no compara directamente ambos extremos.

## IntegraciÃ³n efectiva y variantes

- El Kanban usa acciones locales de `[id]/actions.ts`, incluyendo movimiento y gestiÃ³n de miembros; la invitaciÃ³n local busca una cuenta existente por correo e inserta la membresÃ­a, no envÃ­a correo.
- `_acciones/miembros.ts` ofrece RPC alternativas; el selector de responsables utiliza su consulta de miembros.
- El detalle usa acciones locales de etiquetas, checklist, ediciÃ³n y comentarios; el selector usa `_acciones/responsables.ts`.
- `_acciones/tarjetas.ts` incluye archivar, marcar completada y obtener tablero completo. No asumir que todas estas funciones tienen control visible en la interfaz final.
- `revalidatePath` y `revalidarTablero` actualizan rutas tras mutaciones. Los helpers de permisos verifican sesiÃ³n, rol y pertenencia de tarjeta cuando se utilizan.

## Errores

Validar entradas antes de mutar; mostrar mensajes seguros al usuario. Los errores SQL `P0001` pueden convertirse en mensajes de negocio mediante `mensajeDe`; no exponer credenciales ni trazas internas. La interfaz de arrastre restaura la copia previa ante rechazo.