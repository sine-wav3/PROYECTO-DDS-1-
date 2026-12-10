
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

function Mensaje({
  estado
}: {
  estado: typeof estadoInicial
}) {
  return (
    <p
      role="status"
      className={
        estado.ok ? 'text-green-600' : 'text-red-600'
      }
    >
      {estado.mensaje}
    </p>
  )
}

// formulario crear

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
    <form action={accion} className="space-y-3">

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      <input
        type="text"
        name="nombre"
        placeholder="Nombre de la etiqueta"
        maxLength={40}
        required
        className="rounded border p-2"
      />

      <input
        type="color"
        name="color"
        aria-label="Color de la etiqueta"
        defaultValue="#2563eb"
        className="h-10 w-14"
      />

      <button
        disabled={pendiente}
        className="rounded bg-blue-600 px-4 py-2 text-white"
      >
        {pendiente ? 'Creando...' : 'Crear etiqueta'}
      </button>

      <Mensaje estado={estado} />

    </form>
  )
}

// formulario editar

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

      <input
        type="text"
        name="nombre"
        defaultValue={etiqueta.nombre}
        maxLength={40}
        required
        className="rounded border p-2"
      />

      <input
        type="color"
        name="color"
        aria-label="Color de la etiqueta"
        defaultValue={etiqueta.color}
        className="h-10 w-14"
      />

      <button
        disabled={pendiente}
        className="rounded bg-blue-600 px-3 py-2 text-white"
      >
        {pendiente ? 'Guardando...' : 'Editar'}
      </button>

      <Mensaje estado={estado} />

    </form>
  )
}

// formulario eliminar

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
        disabled={pendiente}
        className="rounded bg-red-600 px-3 py-2 text-white"
      >
        {pendiente ? 'Eliminando...' : 'Eliminar'}
      </button>

      <Mensaje estado={estado} />

    </form>
  )
}
