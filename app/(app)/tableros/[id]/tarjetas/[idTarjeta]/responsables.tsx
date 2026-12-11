
'use client'

import { useActionState } from 'react'
import {
  asignarResponsable,
  quitarResponsable
} from '../../../_acciones/responsables'

type Miembro = {
  id_usuario: string
  nombre: string
  correo: string
  rol: string
}

type Props = {
  idTablero: string
  idTarjeta: string
  miembros: Miembro[]
  idsResponsables: string[]
  puedeEditar: boolean
}

const estadoInicial = {
  ok: false,
  mensaje: ''
}

function obtenerIniciales(nombre: string) {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(palabra => palabra.charAt(0))
    .join('')
    .toUpperCase()
}

function QuitarResponsable({
  idTablero,
  idTarjeta,
  idUsuario
}: {
  idTablero: string
  idTarjeta: string
  idUsuario: string
}) {
  const [estado, accion, pendiente] = useActionState(
    quitarResponsable,
    estadoInicial
  )

  return (
    <form action={accion}>
      <input type="hidden" name="id_tablero" value={idTablero} />
      <input type="hidden" name="id_tarjeta" value={idTarjeta} />
      <input type="hidden" name="id_usuario" value={idUsuario} />

      <button
        type="submit"
        disabled={pendiente}
        title="Quitar responsable"
        className="text-slate-400 hover:text-red-500
                   disabled:opacity-50 transition-colors"
      >
        {pendiente ? '...' : '✕'}
      </button>

      {!estado.ok && estado.mensaje && (
        <p role="alert" className="text-xs text-red-500">
          {estado.mensaje}
        </p>
      )}
    </form>
  )
}

export default function SelectorResponsables({
  idTablero,
  idTarjeta,
  miembros,
  idsResponsables,
  puedeEditar
}: Props) {
  const [estado, accion, pendiente] = useActionState(
    asignarResponsable,
    estadoInicial
  )

  const responsables = miembros.filter(miembro =>
    idsResponsables.includes(miembro.id_usuario)
  )

  const disponibles = miembros.filter(miembro =>
    !idsResponsables.includes(miembro.id_usuario)
  )

  return (
    <section className="pt-5 border-t border-slate-100 space-y-3">

      <h2 className="text-xs font-bold uppercase
                     tracking-wider text-slate-400">
        Responsables
      </h2>

      <div className="flex flex-wrap gap-2">

        {responsables.length === 0 && (
          <p className="text-xs text-slate-400">
            Sin responsables asignados
          </p>
        )}

        {responsables.map(miembro => (
          <div
            key={miembro.id_usuario}
            className="inline-flex items-center gap-2
                       rounded-full border border-slate-200
                       bg-slate-50 px-2 py-1"
          >
            <span
              title={miembro.nombre}
              className="flex h-7 w-7 items-center
                         justify-center rounded-full
                         bg-indigo-100 text-indigo-600
                         text-xs font-bold"
            >
              {obtenerIniciales(miembro.nombre)}
            </span>

            <span className="text-xs font-medium text-slate-700">
              {miembro.nombre}
            </span>

            {puedeEditar && (
              <QuitarResponsable
                idTablero={idTablero}
                idTarjeta={idTarjeta}
                idUsuario={miembro.id_usuario}
              />
            )}
          </div>
        ))}
      </div>

      {puedeEditar && disponibles.length > 0 && (
        <form action={accion} className="space-y-2">

          <input type="hidden" name="id_tablero" value={idTablero} />
          <input type="hidden" name="id_tarjeta" value={idTarjeta} />

          <div className="flex items-center gap-2">

            <select
              name="id_usuario"
              required
              defaultValue=""
              disabled={pendiente}
              aria-label="Seleccionar responsable"
              className="flex-1 min-w-0 rounded-lg
                         border border-slate-200 bg-white
                         px-3 py-2 text-sm text-slate-700
                         outline-none focus:border-indigo-500"
            >
              <option value="" disabled>
                Seleccionar miembro...
              </option>

              {disponibles.map(miembro => (
                <option
                  key={miembro.id_usuario}
                  value={miembro.id_usuario}
                >
                  {miembro.nombre} ({miembro.rol})
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={pendiente}
              className="rounded-lg bg-[#4F46E5]
                         px-4 py-2 text-xs font-semibold
                         text-white hover:bg-indigo-700
                         disabled:opacity-50 transition-colors"
            >
              {pendiente ? 'Asignando...' : '+ Asignar'}
            </button>
          </div>

          {estado.mensaje && (
            <p
              role="status"
              className={`text-xs ${
                estado.ok ? 'text-green-600' : 'text-red-500'
              }`}
            >
              {estado.mensaje}
            </p>
          )}
        </form>
      )}

      {puedeEditar && disponibles.length === 0 && (
        <p className="text-xs text-slate-400">
          No hay más miembros disponibles para asignar.
        </p>
      )}

    </section>
  )
}
