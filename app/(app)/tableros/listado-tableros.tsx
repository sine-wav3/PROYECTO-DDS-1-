
'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  FormularioRenombrar,
  FormularioArchivar,
} from './formularios'
import {
  ModalMiembros,
  type MiembroInfo,
} from './[id]/modal-miembros'

type Tablero = {
  id_tablero: string
  nombre: string
  estado: string
  creado_en: string
  rol: string | null
  miembros: MiembroInfo[]
}

const coloresTarjetas = [
  'bg-[#7057F5]',
  'bg-[#16B9D5]',
  'bg-[#D946EF]',
  'bg-[#F59E0B]',
  'bg-[#10B981]',
  'bg-[#3B82F6]',
]

export function ListadoTableros({
  tableros,
  idUsuarioActual,
}: {
  tableros: Tablero[]
  idUsuarioActual: string
}) {
  const [busqueda, setBusqueda] = useState('')

  const tablerosFiltrados = tableros.filter((tablero) =>
    tablero.nombre.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="m20 20-4-4" />
          </svg>

          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar tableros..."
            aria-label="Buscar tableros"
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <p className="text-sm text-slate-500">
          {tablerosFiltrados.length}{' '}
          {tablerosFiltrados.length === 1 ? 'tablero' : 'tableros'}
        </p>
      </div>

      {tablerosFiltrados.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="font-medium text-slate-700">
            {busqueda
              ? 'No se encontraron tableros.'
              : 'Todavía no tienes tableros activos.'}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {busqueda
              ? 'Intenta buscar con otro nombre.'
              : 'Crea un tablero para comenzar a organizar tu trabajo.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {tablerosFiltrados.map((tablero, indice) => (
            <article
              key={tablero.id_tablero}
              className="group flex min-h-[198px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                className={`h-1 ${coloresTarjetas[indice % coloresTarjetas.length]}`}
              />

              <div className="flex flex-1 flex-col p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.8}
                    >
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                      <path d="M9 4v16M15 4v16" />
                    </svg>
                  </div>

                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[#4F46E5]">
                    {tablero.rol ?? 'Sin rol'}
                  </span>
                </div>

                <h3 className="line-clamp-2 text-base font-bold text-slate-900">
                  {tablero.nombre}
                </h3>

                <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                  <span className="text-xs text-slate-400">
                    {new Date(tablero.creado_en).toLocaleDateString('es-CO')}
                  </span>

                  <Link
                    href={`/tableros/${tablero.id_tablero}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] transition hover:text-[#4338CA]"
                  >
                    Abrir tablero
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-3 py-2.5">
                <ModalMiembros
                  idTablero={tablero.id_tablero}
                  miembros={tablero.miembros}
                  esAdmin={tablero.rol === 'administrador'}
                  idUsuarioActual={idUsuarioActual}
                />

                {tablero.rol === 'administrador' && (
                  <div className="flex items-center gap-4">
                    <FormularioRenombrar
                      id={tablero.id_tablero}
                      nombre={tablero.nombre}
                    />

                    <FormularioArchivar
                      id={tablero.id_tablero}
                    />
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
