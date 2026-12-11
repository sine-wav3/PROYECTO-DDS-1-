# 01. Requisitos

## Objetivo y alcance

Centralizar el trabajo de equipos mediante un tablero visual, distribuir responsabilidades, controlar la capacidad de las listas y conservar trazabilidad de cambios. El alcance es una aplicaciÃ³n web con autenticaciÃ³n y persistencia remota; no se presupone sincronizaciÃ³n en tiempo real, aplicaciÃ³n mÃ³vil nativa ni notificaciones por correo de cada actividad.

## Actores

| Actor | Responsabilidad |
|---|---|
| Visitante | Registrarse, iniciar sesiÃ³n y recuperar contraseÃ±a. |
| Administrador | Gestionar tablero, listas, WIP, miembros y etiquetas. |
| Miembro | Colaborar en tarjetas, responsables, checklist, comentarios y etiquetas segÃºn permisos. |
| Observador | Consultar tablero, detalle, filtros e historial sin modificar contenido. |
| Externo | No debe acceder a un tablero ajeno. |

## Requisitos funcionales y aceptaciÃ³n

| ID | Issue | Requisito | Criterio de aceptaciÃ³n |
|---|---|---|---|
| RF01 | #4 | Persistencia e integridad | Perfil asociado a Auth, correo Ãºnico, posiciones numÃ©ricas y WIP opcional. |
| RF02 | #5 | AutorizaciÃ³n | Funciones devuelven membresÃ­a y rol del usuario autenticado. |
| RF03 | #6 | AutenticaciÃ³n | Credenciales vÃ¡lidas permiten entrar; sesiÃ³n cerrada impide acceso privado. |
| RF04 | #8, #10 | Tableros | Crear, listar, renombrar y archivar; interfaz con formularios/modales. |
| RF05 | #9 | Miembros | Agregar cuenta registrada, cambiar rol y retirar; proteger Ãºltimo administrador. |
| RF06 | #12, #15 | Listas | Crear, renombrar, ordenar, archivar y configurar WIP; mostrar capacidad real. |
| RF07 | #13 | Tarjetas | Crear, editar, archivar y consultar contenido; tÃ­tulo obligatorio. |
| RF08 | #14, #17 | Movimiento | Cambiar lista/posiciÃ³n; rechazar exceso WIP y restaurar estado visual ante error. |
| RF09 | #18, #22 | Responsables | Asignar y quitar miembros del tablero; mostrar iniciales. |
| RF10 | #19, #22 | Etiquetas y checklist | Gestionar colores, asociaciones y elementos; mostrar progreso. |
| RF11 | #20 | Comentarios | Registrar contenido con autor y fecha; consultar conversaciÃ³n. |
| RF12 | #24 | Historial | Registrar cambios y consultar diez registros por pÃ¡gina. |
| RF13 | #25, #26 | BÃºsqueda | Texto, responsable, etiqueta y vencimiento combinables; limpiar y restaurar. |

## Requisitos no funcionales

- Seguridad: sesiÃ³n vÃ¡lida, RLS, validaciÃ³n de entradas y separaciÃ³n de roles; nunca confiar solo en controles visuales.
- Integridad: claves forÃ¡neas, restricciones y triggers para WIP y auditorÃ­a.
- Usabilidad: estados vacÃ­os, carga, mensajes de error, chips, avatares y navegaciÃ³n coherente.
- Rendimiento: consultas relacionales, debounce de 350 ms y paginaciÃ³n de historial; sin afirmar mÃ©tricas no medidas.
- Mantenibilidad: TypeScript, componentes reutilizables, acciones de servidor y control de versiones.

## Alcance de aceptaciÃ³n

Los requisitos describen el comportamiento esperado. La presencia de una funciÃ³n no garantiza que estÃ© conectada a la interfaz ni que todas las polÃ­ticas remotas estÃ©n instaladas. Ver [pruebas](05-pruebas-permisos.md) y [riesgos](08-gestion-del-proyecto.md).