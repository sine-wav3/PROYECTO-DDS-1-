# 08. Gestión del proyecto

## 1. Contexto

**AvanTask** es la plataforma web de gestión de tareas con tableros Kanban desarrollada para **Desarrollo de Software 1 (750009C)**, Universidad del Valle, sede Tuluá.

- **Repositorio:** [PROYECTO-DDS-1-](https://github.com/sine-wav3/PROYECTO-DDS-1-)
- **Tablero de issues:** GitHub Projects del repositorio `[PEGAR ENLACE]`
- **Docente / patrocinadora:** Victoria Ospina Kevin Steven
- **Cronograma planificado:** 14/07/2026 al 18/12/2026 (ProjectLibre)

## 2. Documentos de planificación

| Documento | Ubicación |
|---|---|
| Acta de constitución | [Acta de constitución](entregables/Acta_de_Constitucion.pdf) |
| EDT y diccionario | [EDT y diccionario](entregables/EDT_y_Diccionario.pdf) |
| MER y transformación | [MER](entregables/MER.pdf) · [Transformación](entregables/Transformacion_MER.pdf) |

> Copia los PDF en `docs/entregables/` con estos nombres, o ajusta los enlaces a los nombres reales de tus archivos.

## 3. Equipo y responsabilidades

| Integrante | Rol en el proyecto |
|---|---|
| Santiago Serrano Morales | Director del proyecto / Frontend |
| Nicolás Cardona García | Desarrollo |
| Daniela Franco Ibarra | Bases de datos / QA y documentación / Backend |
| Laura Sofía Echeverry González | Desarrollo / Frontend |

> Los roles corresponden al EDT inicial. La distribución real del trabajo de desarrollo está en la sección 5.

## 4. Trazabilidad de issues

La columna **Responsable** indica quién entregó cada issue. Completa los que aparecen como `[completar]` con la información del tablero de GitHub.

| Issue | Entregable | Responsable | Evidencia / estado |
|---|---|---|---|
| #4 | Esquema, perfil y triggers | Daniela | Esquema aplicado en Supabase |
| #5 | Helpers de roles | Nicolás | Pruebas previas |
| #6 | Interfaz de autenticación | Daniela | 7 comprobaciones reportadas |
| #8 | Tableros | Nicolás | Pruebas previas |
| #9 | Miembros | Daniela | Funciones SQL y acciones de servidor presentes; modal conectado a `_acciones/miembros.ts` |
| #10 | Dashboard y modales | Laura | Componentes presentes |
| #12 | Listas y WIP | Nicolás | Pruebas previas |
| #13 | Tarjetas | Daniela | Acciones presentes; verificar conexión de archivar y completar con la interfaz |
| #14 | Movimiento de tarjetas | Nicolás | Función SQL probada previamente; la interfaz final usa `UPDATE` |
| #15 | Kanban y estados de carga | Santiago | Componentes y *loading* presentes |
| #17 | Arrastrar y soltar | Santiago | dnd-kit, actualización optimista y notificación presentes |
| #18 | Responsables y vencimiento | Daniela | Acciones presentes; pruebas adicionales en #22 |
| #19 | Etiquetas y checklist | Nicolás | Pruebas previas |
| #20 | Comentarios | Daniela | Acciones y sección presentes |
| #22 | Selector de responsables, etiquetas y chips | Nicolás | 16/16 comprobaciones reportadas |
| #24 | Historial | Nicolás y Daniela | Historial base de Nicolás; triggers complementarios de Daniela (`supabase/historial_triggers.sql`) |
| #25 | Búsqueda (backend) | Daniela | Acción presente; pruebas adicionales en #26 |
| #26 | Filtros (interfaz) | Laura | 18/18 comprobaciones reportadas |

## 5. Aporte individual

| Integrante | Aportes principales |
|---|---|
| Daniela | Esquema y triggers (#4), miembros y roles (#9), tarjetas (#13), responsables y vencimiento (#18), comentarios (#20), búsqueda (#25), triggers de historial, pruebas de permisos y documentación |
| Nicolás | Helpers de roles (#5), tableros (#8), listas y WIP (#12), movimiento (#14), etiquetas y checklist (#19), historial base (#24), selector de responsables y chips (#22), filtros (#26) |
| Santiago | `[completar]` |
| Laura | `[completar]` |

Nicolás trabajó sobre la rama `nicolas` y preparó un commit conjunto para los issues #22 y #26.

## 6. Flujo de trabajo

1. Crear una rama por issue.
2. Implementar y probar.
3. Revisar el *diff* y ejecutar `npx tsc --noEmit` y `npm run build`.
4. Crear un commit con mensaje descriptivo (por ejemplo, `feat(be-09): responsables y fecha de vencimiento`).
5. Publicar la rama y abrir un PR hacia `main`, con `Closes #N` en la descripción.
6. Pedir revisión a un compañero antes de fusionar.

Nunca se suben secretos (`.env.local`) ni dependencias instaladas (`node_modules`).

## 7. Riesgos y mejoras pendientes

| Riesgo | Estado / acción recomendada |
|---|---|
| El esquema base no está versionado en el repositorio | Subir el script del esquema a `/supabase` y comprobar una instalación en una base vacía |
| Acciones duplicadas entre `[id]/actions.ts` y `_acciones/` | La invitación ya usa la versión con validación de rol. Consolidar el resto cuando el equipo lo acuerde, tras comprobar quién consume cada función |
| El movimiento de tarjetas no usa la función SQL `move_card` | Evaluar la integración y probar la concurrencia del límite WIP |
| Invitar a una cuenta que no comparte tablero | **Resuelto:** `invitar_miembro` (RPC) busca el correo con permisos elevados y valida que quien invita sea administrador |
| Archivar y completar tarjeta pueden no estar conectados a la interfaz | Verificar los controles y conectarlos si faltan |
| Los filtros se reinician al volver a montar la vista | Considerar guardarlos en la URL o en un estado superior |
| La fecha visual (UTC) y el filtro (hora de Colombia) pueden discrepar de noche | Unificar el criterio de fecha |
| Auditoría completa | Repetir las pruebas de todas las operaciones y verificar usuario, tarjeta y que no se registren acciones rechazadas |

## 8. Criterios de entrega

- Código versionado en GitHub con aportes de los cuatro integrantes.
- Build sin errores.
- Scripts SQL en `/supabase`.
- Documentación en `/docs`.
- Pruebas trazables (ver [05 Pruebas de permisos](05-pruebas-permisos.md)).
- Capturas reales en el manual de usuario.
- Aplicación desplegada y accesible por URL.
- Demostración en la sustentación.

**Estado de las pruebas:** la matriz previa tiene 48 casos, con 25 aprobados y 23 pendientes de confirmación específica. Las 34 comprobaciones adicionales de #22 y #26 están reportadas como aprobadas.