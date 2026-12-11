
'use client'

import {
  useActionState,
  useState,
  useSyncExternalStore,
} from 'react'
import { createPortal } from 'react-dom'

import {
  crearTablero,
  renombrarTablero,
  archivarTablero,
} from './actions'

const estadoInicial = {
  ok: false,
  mensaje: '',
}

const suscripcionVacia = () => () => {}
const obtenerSnapshotCliente = () => true
const obtenerSnapshotServidor = () => false

function Mensaje({
  estado,
}: {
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

function Modal({
  titulo,
  descripcion,
  children,
  cerrar,
}: {
  titulo: string
  descripcion: string
  children: React.ReactNode
  cerrar: () => void
}) {
  const montado = useSyncExternalStore(
    suscripcionVacia,
    obtenerSnapshotCliente,
    obtenerSnapshotServidor
  )

  if (!montado) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          cerrar()
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal"
        className="w-full max-w-md space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="titulo-modal"
              className="text-lg font-bold text-slate-900"
            >
              {titulo}
            </h2>

            <p className="text-sm text-slate-500">
              {descripcion}
            </p>
          </div>

          <button
            type="button"
            onClick={cerrar}
            aria-label="Cerrar modal"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {children}
      </section>
    </div>,
    document.body
  )
}

export function FormularioCrear() {
  const [abierto, setAbierto] = useState(false)

  async function crearTableroYCerrar(
    prevState: typeof estadoInicial,
    formData: FormData
  ) {
    const resultado = await crearTablero(prevState, formData)

    if (resultado.ok) {
      setAbierto(false)
    }

    return resultado
  }

  const [estado, accion, pendiente] = useActionState(
    crearTableroYCerrar,
    estadoInicial
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4338CA]"
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 5v14m-7-7h14"
          />
        </svg>
        Crear tablero
      </button>

      {abierto && (
        <Modal
          titulo="Crear nuevo tablero"
          descripcion="Dale un nombre al espacio de trabajo."
          cerrar={() => setAbierto(false)}
        >
          <form action={accion} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="nombre-nuevo-tablero"
                className="text-sm font-medium text-slate-700"
              >
                Nombre del tablero
              </label>

              <input
                id="nombre-nuevo-tablero"
                name="nombre"
                placeholder="Ej. Proyecto Software"
                required
                autoFocus
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <Mensaje estado={estado} />

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={pendiente}
                className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pendiente ? 'Creando...' : 'Crear tablero'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

export function FormularioRenombrar({
  id,
  nombre,
}: {
  id: string
  nombre: string
}) {
  const [abierto, setAbierto] = useState(false)

  async function renombrarTableroYCerrar(
    prevState: typeof estadoInicial,
    formData: FormData
  ) {
    const resultado = await renombrarTablero(prevState, formData)

    if (resultado.ok) {
      setAbierto(false)
    }

    return resultado
  }

  const [estado, accion, pendiente] = useActionState(
    renombrarTableroYCerrar,
    estadoInicial
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#4F46E5]"
      >
        <svg
          className="h-3.5 w-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16.862 4.487l1.687-1.688a2.121 2.121 0 113 3l-1.688 1.687m-3-3L7.5 16.85a4 4 0 00-1 1.7l-.5 2 2-.5a4 4 0 001.7-1L19.862 7.487m-3-3L19.862 7.487"
          />
        </svg>
        Editar
      </button>

      {abierto && (
        <Modal
          titulo="Renombrar tablero"
          descripcion="Escribe el nuevo nombre para este tablero."
          cerrar={() => setAbierto(false)}
        >
          <form action={accion} className="space-y-4">
            <input
              type="hidden"
              name="id_tablero"
              value={id}
            />

            <div className="space-y-1.5">
              <label
                htmlFor={`nombre-tablero-${id}`}
                className="text-sm font-medium text-slate-700"
              >
                Nombre del tablero
              </label>

              <input
                id={`nombre-tablero-${id}`}
                name="nombre"
                defaultValue={nombre}
                required
                autoFocus
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <Mensaje estado={estado} />

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={pendiente}
                className="rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pendiente ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}

export function FormularioArchivar({
  id,
}: {
  id: string
}) {
  const [abierto, setAbierto] = useState(false)

  async function archivarTableroYCerrar(
    prevState: typeof estadoInicial,
    formData: FormData
  ) {
    const resultado = await archivarTablero(prevState, formData)

    if (resultado.ok) {
      setAbierto(false)
    }

    return resultado
  }

  const [estado, accion, pendiente] = useActionState(
    archivarTableroYCerrar,
    estadoInicial
  )

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-red-600"
      >
        <svg
          className="h-3.5 w-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 6h18M8 6V4h8v2m-9 0l1 14h8l1-14M10 11v5m4-5v5"
          />
        </svg>
        Archivar
      </button>

      {abierto && (
        <Modal
          titulo="Archivar tablero"
          descripcion="El tablero dejará de aparecer entre tus tableros activos."
          cerrar={() => setAbierto(false)}
        >
          <form action={accion} className="space-y-4">
            <input
              type="hidden"
              name="id_tablero"
              value={id}
            />

            <div className="rounded-lg bg-red-50 p-4">
              <p className="text-sm text-red-700">
                ¿Estás seguro de que deseas archivar este tablero?
                Podrás conservar su información en el sistema.
              </p>
            </div>

            <Mensaje estado={estado} />

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setAbierto(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={pendiente}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {pendiente ? 'Archivando...' : 'Sí, archivar'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  )
}
