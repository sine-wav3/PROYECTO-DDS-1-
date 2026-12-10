'use client'

import React, { useActionState } from 'react'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import {
    actualizarDetalleTarjeta,
    asociarEtiqueta,
    desasociarEtiqueta,
    crearElemento,
    editarElemento,
    cambiarEstadoElemento,
    eliminarElemento,
    crearComentario,
    eliminarComentario
} from './actions'

const estadoInicial = { ok: false, mensaje: '' }

type Etiqueta = {
    id_etiqueta: string
    nombre: string
    color: string
}

type Elemento = {
    id_elemento: string
    descripcion: string
    estado: string
}

type ComentarioInfo = {
    id_comentario: string
    id_usuario: string
    contenido: string
    fecha_publicacion: string
    autor_nombre: string
}

// ⋆˙⟡ formulario principal para editar título, descripción y fecha de vencimiento (issue #21)
export function FormularioDetalleTarjeta({
                                             idTablero,
                                             idTarjeta,
                                             titulo,
                                             descripcion,
                                             fechaVencimiento,
                                             estaVencida,
                                             puedeEditar
                                         }: {
    idTablero: string
    idTarjeta: string
    titulo: string
    descripcion: string | null
    fechaVencimiento: string | null
    estaVencida: boolean
    puedeEditar: boolean
}) {
    const [estado, accion, pendiente] = useActionState(actualizarDetalleTarjeta, estadoInicial)

    return (
        <form action={accion} className="space-y-4">
      <input type="hidden" name="id_tablero" value={idTablero} />
      <input type="hidden" name="id_tarjeta" value={idTarjeta} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
        <div className="sm:col-span-2">
          <Input
              name="titulo"
              label="Título de la tarjeta"
              defaultValue={titulo}
              disabled={!puedeEditar}
              required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
            <span>Fecha de vencimiento</span>
              {estaVencida && (
                  <span className="text-[11px] font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                Vencida
              </span>
              )}
          </label>
          <input
              type="date"
              name="fecha_vencimiento"
              defaultValue={fechaVencimiento ?? ''}
              disabled={!puedeEditar}
              className={`w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 ${
                  estaVencida
                      ? 'border-red-400 bg-red-50/60 text-red-700 font-semibold focus:border-red-500 focus:ring-red-500/20'
                      : 'border-slate-200 bg-white text-slate-900 focus:border-[#4F46E5] focus:ring-indigo-500/20'
              }`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-semibold text-slate-700">Descripción</label>
        <textarea
            name="descripcion"
            rows={3}
            defaultValue={descripcion ?? ''}
            disabled={!puedeEditar}
            placeholder="Añade una descripción más detallada..."
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-50"
        />
      </div>

            {puedeEditar && (
                <div className="flex items-center justify-between gap-3">
          {estado.mensaje ? (
              <p className={`text-xs font-medium ${estado.ok ? 'text-emerald-600' : 'text-red-600'}`}>
              {estado.mensaje}
            </p>
          ) : (
              <span />
          )}
                    <Button type="submit" size="sm" isLoading={pendiente}>
            Guardar cambios
          </Button>
        </div>
            )}
    </form>
    )
}

// .✦ ݁˖ asociar y desasociar etiquetas
export function FormularioAsociarEtiqueta({
                                              idTablero,
                                              idTarjeta,
                                              etiquetas
                                          }: {
    idTablero: string
    idTarjeta: string
    etiquetas: Etiqueta[]
}) {
    const [estado, accion, pendiente] = useActionState(asociarEtiqueta, estadoInicial)

    return (
        <form action={accion} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id_tablero" value={idTablero} />
      <input type="hidden" name="id_tarjeta" value={idTarjeta} />

      <select
          name="id_etiqueta"
          required
          defaultValue=""
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#4F46E5] focus:outline-none"
      >
        <option value="" disabled>
          + Añadir etiqueta...
        </option>
          {etiquetas.map((etiqueta) => (
              <option key={etiqueta.id_etiqueta} value={etiqueta.id_etiqueta}>
            {etiqueta.nombre}
          </option>
          ))}
      </select>

      <Button type="submit" size="sm" variant="secondary" disabled={pendiente || etiquetas.length === 0}>
        {pendiente ? 'Añadiendo...' : 'Asociar'}
      </Button>

            {estado.mensaje && (
                <span className={`text-xs ${estado.ok ? 'text-emerald-600' : 'text-red-600'}`}>
          {estado.mensaje}
        </span>
            )}
    </form>
    )
}

export function FormularioDesasociarEtiqueta({
                                                 idTablero,
                                                 idTarjeta,
                                                 idEtiqueta
                                             }: {
    idTablero: string
    idTarjeta: string
    idEtiqueta: string
}) {
    const [_, accion, pendiente] = useActionState(desasociarEtiqueta, estadoInicial)

    return (
        <form action={accion} className="inline">
      <input type="hidden" name="id_tablero" value={idTablero} />
      <input type="hidden" name="id_tarjeta" value={idTarjeta} />
      <input type="hidden" name="id_etiqueta" value={idEtiqueta} />
      <button
          type="submit"
          disabled={pendiente}
          title="Quitar etiqueta"
          className="ml-1 opacity-75 hover:opacity-100 cursor-pointer font-bold"
      >
        ×
      </button>
    </form>
    )
}

// ✮⋆˙ crear ítem en el checklist (issue #23)
export function FormularioCrearElemento({
                                            idTablero,
                                            idTarjeta
                                        }: {
    idTablero: string
    idTarjeta: string
}) {
    const [estado, accion, pendiente] = useActionState(crearElemento, estadoInicial)

    return (
        <form action={accion} className="space-y-1.5">
      <input type="hidden" name="id_tablero" value={idTablero} />
      <input type="hidden" name="id_tarjeta" value={idTarjeta} />
      <div className="flex gap-2">
        <Input
            name="descripcion"
            placeholder="Añadir un elemento al checklist..."
            maxLength={200}
            required
        />
        <Button type="submit" size="sm" isLoading={pendiente} className="shrink-0">
          Añadir
        </Button>
      </div>
            {estado.mensaje && !estado.ok && (
                <p className="text-xs text-red-600">{estado.mensaje}</p>
            )}
    </form>
    )
}

// ⋆˙⟡ fila interactiva con checkbox real y acciones del checklist (issue #23)
export function FormulariosElemento({
                                        idTablero,
                                        idTarjeta,
                                        elemento,
                                        puedeEditar
                                    }: {
    idTablero: string
    idTarjeta: string
    elemento: Elemento
    puedeEditar: boolean
}) {
    const [_, accionCambiar, pendienteCambiar] = useActionState(cambiarEstadoElemento, estadoInicial)
    const [__, accionEditar, pendienteEditar] = useActionState(editarElemento, estadoInicial)
    const [___, accionEliminar, pendienteEliminar] = useActionState(eliminarElemento, estadoInicial)

    const completado = elemento.estado === 'completado'

    return (
        <div className="flex items-center justify-between gap-3 py-2 px-3 rounded-xl bg-slate-50 border border-slate-200/70 group">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {/* checkbox de estado */}
          <form action={accionCambiar}>
          <input type="hidden" name="id_tablero" value={idTablero} />
          <input type="hidden" name="id_tarjeta" value={idTarjeta} />
          <input type="hidden" name="id_elemento" value={elemento.id_elemento} />
          <input type="hidden" name="estado" value={completado ? 'pendiente' : 'completado'} />
          <button
              type="submit"
              disabled={!puedeEditar || pendienteCambiar}
              aria-label={completado ? 'Marcar como pendiente' : 'Marcar como completado'}
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                  completado
                      ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                      : 'bg-white border-slate-300 hover:border-[#4F46E5]'
              }`}
          >
            {completado && (
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        </form>

          {/* descripción editable en línea */}
          {puedeEditar ? (
              <form action={accionEditar} className="flex-1 flex items-center gap-2 min-w-0">
            <input type="hidden" name="id_tablero" value={idTablero} />
            <input type="hidden" name="id_tarjeta" value={idTarjeta} />
            <input type="hidden" name="id_elemento" value={elemento.id_elemento} />
            <input
                type="text"
                name="descripcion"
                defaultValue={elemento.descripcion}
                maxLength={200}
                disabled={pendienteEditar}
                onBlur={(e) => {
                    if (e.currentTarget.value.trim() !== elemento.descripcion) {
                        e.currentTarget.form?.requestSubmit()
                    }
                }}
                className={`w-full bg-transparent text-sm focus:bg-white focus:px-2 focus:py-1 focus:rounded focus:border focus:border-indigo-300 focus:outline-none ${
                    completado ? 'line-through text-slate-400' : 'text-slate-800'
                }`}
            />
          </form>
          ) : (
              <span className={`text-sm truncate ${completado ? 'line-through text-slate-400' : 'text-slate-800'}`}>
            {elemento.descripcion}
          </span>
          )}
      </div>

            {puedeEditar && (
                <form
                    action={accionEliminar}
                    onSubmit={(e) => {
                        if (!window.confirm('¿Eliminar esta tarea del checklist?')) e.preventDefault()
                    }}
                >
          <input type="hidden" name="id_tablero" value={idTablero} />
          <input type="hidden" name="id_tarjeta" value={idTarjeta} />
          <input type="hidden" name="id_elemento" value={elemento.id_elemento} />
          <button
              type="submit"
              disabled={pendienteEliminar}
              title="Eliminar tarea"
              className="text-slate-400 hover:text-red-600 p-1 rounded transition-colors cursor-pointer"
          >
            ✕
          </button>
        </form>
            )}
    </div>
    )
}

// .✦ ݁˖ sección de comentarios con autor y fecha (issue #23)
export function SeccionComentarios({
                                       idTablero,
                                       idTarjeta,
                                       comentarios,
                                       puedeEditar,
                                       idUsuarioActual,
                                       esAdmin
                                   }: {
    idTablero: string
    idTarjeta: string
    comentarios: ComentarioInfo[]
    puedeEditar: boolean
    idUsuarioActual: string
    esAdmin: boolean
}) {
    const [estado, accion, pendiente] = useActionState(crearComentario, estadoInicial)
    const [_, accionEliminar, pendienteEliminar] = useActionState(eliminarComentario, estadoInicial)

    return (
        <div className="space-y-4">
      {puedeEditar && (
          <form action={accion} className="space-y-2">
          <input type="hidden" name="id_tablero" value={idTablero} />
          <input type="hidden" name="id_tarjeta" value={idTarjeta} />
          <div className="flex flex-col sm:flex-row gap-2">
            <input
                type="text"
                name="contenido"
                placeholder="Escribe un comentario sobre esta tarjeta..."
                required
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <Button type="submit" size="md" isLoading={pendiente}>
              Comentar
            </Button>
          </div>
              {estado.mensaje && !estado.ok && (
                  <p className="text-xs text-red-600">{estado.mensaje}</p>
              )}
        </form>
      )}

            {comentarios.length === 0 ? (
                <p className="text-xs text-slate-400 italic">Aún no hay comentarios en esta tarjeta.</p>
            ) : (
                <div className="space-y-3">
          {comentarios.map((c) => {
              const inicial = c.autor_nombre.charAt(0).toUpperCase()
              const puedeBorrar = esAdmin || c.id_usuario === idUsuarioActual
              const fechaFormateada = new Date(c.fecha_publicacion).toLocaleString('es-CO', {
                  timeZone: 'America/Bogota',
                  dateStyle: 'medium',
                  timeStyle: 'short'
              })

              return (
                  <div
                      key={c.id_comentario}
                      className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
                  >
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-full bg-indigo-100 text-[#4F46E5] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {inicial}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900">{c.autor_nombre}</span>
                      <span className="text-[11px] text-slate-400">{fechaFormateada}</span>
                    </div>
                    <p className="text-sm text-slate-700 break-words">{c.contenido}</p>
                  </div>
                </div>

                      {puedeBorrar && (
                          <form
                              action={accionEliminar}
                              onSubmit={(e) => {
                                  if (!window.confirm('¿Eliminar este comentario?')) e.preventDefault()
                              }}
                          >
                    <input type="hidden" name="id_tablero" value={idTablero} />
                    <input type="hidden" name="id_tarjeta" value={idTarjeta} />
                    <input type="hidden" name="id_comentario" value={c.id_comentario} />
                    <button
                        type="submit"
                        disabled={pendienteEliminar}
                        className="text-xs text-slate-400 hover:text-red-600 cursor-pointer"
                        title="Eliminar comentario"
                    >
                      ✕
                    </button>
                  </form>
                      )}
              </div>
              )
          })}
        </div>
            )}
    </div>
    )
}