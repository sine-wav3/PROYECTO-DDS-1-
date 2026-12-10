
'use client'

import { useActionState } from 'react'
import {
  crearTablero,
  renombrarTablero,
  archivarTablero
} from './actions'

const estadoInicial = {
  ok: false,
  mensaje: ''
}

function Mensaje({ estado }: {
  estado: { ok: boolean; mensaje: string }
}) {
  if (!estado.mensaje) return null

  return (
    <p
      role="status"
      className={`text-sm ${
        estado.ok ? 'text-green-600' : 'text-red-600'
      }`}
    >
      {estado.mensaje}
    </p>
  )
}

export function FormularioCrear() {
  const [estado, accion, pendiente] = useActionState(
    crearTablero,
    estadoInicial
  )

  return (
    <form action={accion} className="space-y-3">
      <input
        name="nombre"
        placeholder="Nombre del nuevo tablero"
        aria-label="Nombre del nuevo tablero"
        required
        className="w-full rounded border p-2"
      />

      <button
        type="submit"
        disabled={pendiente}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {pendiente ? 'Creando...' : 'Crear tablero'}
      </button>

      <Mensaje estado={estado} />
    </form>
  )
}

export function FormularioRenombrar({
  id,
  nombre
}: {
  id: string
  nombre: string
}) {
  const [estado, accion, pendiente] = useActionState(
    renombrarTablero,
    estadoInicial
  )

  return (
    <form action={accion} className="space-y-2">
      <input type="hidden" name="id_tablero" value={id} />

      <input
        name="nombre"
        defaultValue={nombre}
        aria-label="Nuevo nombre del tablero"
        required
        className="w-full rounded border p-2"
      />

      <button
        type="submit"
        disabled={pendiente}
        className="rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
      >
        {pendiente ? 'Guardando...' : 'Renombrar'}
      </button>

      <Mensaje estado={estado} />
    </form>
  )
}

export function FormularioArchivar({ id }: { id: string }) {
  const [estado, accion, pendiente] = useActionState(
    archivarTablero,
    estadoInicial
  )

  return (
    <form
      action={accion}
      className="space-y-2"
      onSubmit={(event) => {
        if (!window.confirm('¿Deseas archivar este tablero?')) {
          event.preventDefault()
        }
      }}
    >
      <input type="hidden" name="id_tablero" value={id} />

      <button
        type="submit"
        disabled={pendiente}
        className="rounded bg-red-600 px-3 py-2 text-white disabled:opacity-50"
      >
        {pendiente ? 'Archivando...' : 'Archivar'}
      </button>

      <Mensaje estado={estado} />
    </form>
  )
}
