# 06. Manual de usuario

Guía para usar AvanTask, la plataforma web de gestión de tareas con tableros Kanban.

## 1. Acceso

### Registrarse
1. Abre la URL de AvanTask y entra a **Registro**.
2. Escribe tu nombre, tu correo y una contraseña de **al menos ocho caracteres**.
3. Si la configuración lo exige, confirma tu correo desde el mensaje que recibirás.

### Iniciar y cerrar sesión
1. En **Login**, ingresa tu correo y tu contraseña.
2. Para salir, usa **Cerrar sesión** en la navegación privada.

### Recuperar la contraseña
1. Pulsa **Recuperar contraseña** e ingresa tu correo.
2. Abre el enlace que recibes por correo.
3. Define tu nueva contraseña.

## 2. Tableros

1. En **Mis tableros**, crea un tablero con un nombre descriptivo. Quien lo crea queda como **administrador**.
2. Abre el tablero desde el listado.
3. Los administradores pueden **renombrar** y **archivar** desde los controles de gestión.

> Archivar oculta el tablero del listado activo, pero **no lo elimina** de la base de datos.

## 3. Listas y límite de trabajo en curso (WIP)

Solo el administrador gestiona las listas.

1. Añade listas, por ejemplo: *Por hacer*, *En progreso* y *Hecho*.
2. Con los controles de cada lista puedes cambiar su nombre, su posición o archivarla.
3. Para configurar el **WIP**, escribe un número entero positivo. Déjalo vacío para quitar el límite.

Cosas que debes saber:

- El contador muestra la ocupación real de la lista, no las coincidencias de una búsqueda.
- Si una lista está llena, mueve primero una tarjeta fuera de ella antes de agregar otra.

## 4. Miembros

1. Abre el gestor de miembros del tablero.
2. Escribe el correo de una cuenta **ya registrada** y elige el rol: administrador, miembro u observador.
3. Para cambiar el rol o retirar a alguien, usa los controles junto a su nombre.

| Rol | Puede |
|---|---|
| Administrador | Todo: tablero, listas, miembros y WIP |
| Miembro | Crear y editar tarjetas, comentar |
| Observador | Solo consultar |

> La plataforma **no envía correos de invitación**. La persona agregada verá el tablero en su lista al recargar la página.
>
> Si una cuenta registrada no aparece al invitarla, solicita al equipo técnico revisar las políticas de acceso a los perfiles de usuario.

## 5. Tarjetas

1. En una lista activa, pulsa **Añadir tarjeta**, escribe el título y, si quieres, una descripción.
2. Abre la tarjeta para consultar o modificar sus detalles y su fecha de vencimiento.
3. Para cambiar una tarjeta de lista o de orden, arrástrala desde el control de movimiento.

Cosas que debes saber:

- Si el movimiento es rechazado (por ejemplo, por el límite WIP), la interfaz restaura el estado anterior y muestra una notificación.
- Limpia los filtros antes de arrastrar.

## 6. Responsables y etiquetas

### Responsables
1. En el detalle de la tarjeta, selecciona un miembro disponible y pulsa **Asignar**.
2. Para retirarlo, usa el control de eliminación junto a su nombre.

Los avatares muestran las iniciales, y el nombre completo aparece al pasar el cursor.

### Etiquetas
1. En el gestor de etiquetas del tablero, crea una etiqueta con nombre y color. El administrador puede editarla o eliminarla.
2. En el detalle de la tarjeta, asocia o desasocia etiquetas existentes.

Las etiquetas aparecen como chips en el tablero Kanban con los colores guardados.

## 7. Lista de verificación y comentarios

### Lista de verificación
1. Añade elementos y edita su descripción cuando lo necesites.
2. Márcalos como completados o pendientes.
3. Elimínalos cuando corresponda.

Puedes consultar el progreso según los elementos completados.

### Comentarios
1. Escribe tu comentario y envíalo.
2. La conversación muestra el autor y la fecha de cada mensaje.

Los controles de eliminación dependen de tu permiso en el tablero.

## 8. Buscar y filtrar

1. Escribe parte del título o de la descripción y espera la búsqueda automática.
2. Filtra por **responsable** y por **etiqueta**.
3. Abre **Vencimiento** para elegir un rango *Desde / Hasta* o marcar **Solo tarjetas vencidas**.
4. Los filtros se pueden combinar.
5. Pulsa **Limpiar filtros** para restaurar el tablero completo y volver a habilitar el arrastre.

Si no hay resultados, revisa los criterios. Ocultar tarjetas con un filtro no cambia el contador WIP.

## 9. Historial

1. Abre **Historial** desde el tablero.
2. Consulta los eventos recientes. Se muestran **diez registros por página**; usa la paginación para ver los anteriores.

> El historial se genera automáticamente con triggers de la base de datos. No se debe editar manualmente.

## 10. Solución de problemas

| Síntoma | Qué hacer |
|---|---|
| No puedo editar | Revisa tu rol: el observador solo consulta. |
| No puedo mover una tarjeta | Limpia los filtros, revisa el límite WIP y verifica que tu sesión siga activa. |
| No encuentro una tarjeta | Limpia los filtros y comprueba si la tarjeta o su lista fueron archivadas. |
| No puedo asignar a un usuario | Confirma que pertenece al tablero. |
| El enlace de recuperación no funciona | Solicita uno nuevo. |
| El error persiste | Informa al equipo qué operación hacías, la hora y el mensaje que apareció, **sin compartir contraseñas**. |

## Capturas pendientes

La carpeta `img/` está reservada para las capturas reales de: login, dashboard, Kanban, miembros, detalle de tarjeta, etiquetas, filtros e historial.

Cuando las tengas, guárdalas en `docs/img/` y enlázalas así:

```markdown
![Pantalla de login](img/01-login.png)
```

No agregues el enlace antes de que exista el archivo, para evitar imágenes rotas.