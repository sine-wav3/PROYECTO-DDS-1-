

'use client'

import { useActionState } from 'react'

import {
  crearEtiqueta,
  editarEtiqueta,
  eliminarEtiqueta
} from './actions'

const estadoInicial = {
  ok: false,
  mensaje: ''
}

type Etiqueta = {
  id_etiqueta: string
  nombre: string
  color: string
}

// Mensajes de respuesta
function Mensaje({
  estado
}: {
  estado: typeof estadoInicial
}) {
  if (!estado.mensaje) return null

  return (
    <p
      role="status"
      className={`text-xs font-medium ${
        estado.ok ? 'text-emerald-600' : 'text-red-600'
      }`}
    >
      {estado.mensaje}
    </p>
  )
}

// Estilos compartidos para los selectores de color
const estiloColor =
  "h-12 w-20 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white p-1 transition-colors hover:border-[#4F46E5] [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0"

// Formulario crear etiqueta
export function FormularioCrearEtiqueta({
  idTablero
}: {
  idTablero: string
}) {

  const [estado, accion, pendiente] = useActionState(
    crearEtiqueta,
    estadoInicial
  )

  return (
    <form action={accion} className="space-y-4">

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">

        {/* Nombre */}
        <div className="min-w-0 flex-1">
          <label
            htmlFor="nombre-nueva-etiqueta"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nombre de la etiqueta
          </label>

          <input
            id="nombre-nueva-etiqueta"
            type="text"
            name="nombre"
            placeholder="Ej. Urgente, Diseño, Pendiente..."
            maxLength={40}
            required
            className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Color */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="color-nueva-etiqueta"
            className="text-xs font-semibold text-slate-700"
          >
            Color
          </label>

          <input
            id="color-nueva-etiqueta"
            type="color"
            name="color"
            aria-label="Color de la etiqueta"
            defaultValue="#4F46E5"
            className={estiloColor}
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={pendiente}
          className="h-12 shrink-0 rounded-xl bg-[#4F46E5] px-6 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendiente ? 'Creando...' : 'Crear etiqueta'}
        </button>

      </div>

      <Mensaje estado={estado} />

    </form>
  )
}

// Formulario editar etiqueta
export function FormularioEditarEtiqueta({
  idTablero,
  etiqueta
}: {
  idTablero: string
  etiqueta: Etiqueta
}) {

  const [estado, accion, pendiente] = useActionState(
    editarEtiqueta,
    estadoInicial
  )

  return (
    <form action={accion} className="space-y-3">

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      <input
        type="hidden"
        name="id_etiqueta"
        value={etiqueta.id_etiqueta}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">

        {/* Nombre */}
        <div className="min-w-0 flex-1">
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Nombre
          </label>

          <input
            type="text"
            name="nombre"
            defaultValue={etiqueta.nombre}
            maxLength={40}
            required
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition-all focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Color */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Color
          </label>

          <input
            type="color"
            name="color"
            aria-label="Color de la etiqueta"
            defaultValue={etiqueta.color}
            className={estiloColor}
          />
        </div>

        {/* Botón */}
        <button
          type="submit"
          disabled={pendiente}
          className="h-11 shrink-0 rounded-xl bg-[#4F46E5] px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendiente ? 'Guardando...' : 'Guardar cambios'}
        </button>

      </div>

      <Mensaje estado={estado} />

    </form>
  )
}

// Formulario eliminar etiqueta
export function FormularioEliminarEtiqueta({
  idTablero,
  idEtiqueta
}: {
  idTablero: string
  idEtiqueta: string
}) {

  const [estado, accion, pendiente] = useActionState(
    eliminarEtiqueta,
    estadoInicial
  )

  return (
    <form
      action={accion}
      onSubmit={(e) => {
        if (!confirm('¿Deseas eliminar esta etiqueta?')) {
          e.preventDefault()
        }
      }}
      className="flex flex-col items-end gap-2"
    >

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      <input
        type="hidden"
        name="id_etiqueta"
        value={idEtiqueta}
      />

      <button
        type="submit"
        disabled={pendiente}
        className="rounded-xl border border-red-100 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pendiente ? 'Eliminando...' : 'Eliminar etiqueta'}
      </button>

      <Mensaje estado={estado} />

    </form>
  )
}
