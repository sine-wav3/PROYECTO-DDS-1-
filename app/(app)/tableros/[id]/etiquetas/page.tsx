
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/utils/supabase/server'

import { listarEtiquetas } from './actions'

import {
  FormularioCrearEtiqueta,
  FormularioEditarEtiqueta,
  FormularioEliminarEtiqueta
} from './formularios'

export default async function EtiquetasPage({
  params
}: {
  params: Promise<{ id: string }>
}) {

  await connection()

  const { id } = await params

  const supabase = await createClient()

  const { data: tablero, error } = await supabase
    .from('tablero')
    .select('id_tablero, nombre, estado')
    .eq('id_tablero', id)
    .eq('estado', 'activo')
    .maybeSingle()

  if (error || !tablero) {
    notFound()
  }

  const { data: rol } = await supabase.rpc(
    'board_role',
    { p_board_id: id }
  )

  const etiquetas = await listarEtiquetas(id)

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">

      {/* Encabezado */}
      <section className="space-y-4">

        <Link
          href={`/tableros/${id}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-[#4F46E5]"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 18l-6-6 6-6"
            />
          </svg>
          Volver al tablero
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

          <div>
            <p className="mb-2 text-sm text-slate-500">
              Mis tableros / {tablero.nombre} / Etiquetas
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Etiquetas
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Organiza y clasifica las tareas de tu tablero.
            </p>
          </div>

          <span className="w-fit rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold capitalize text-[#4F46E5]">
            {rol ?? 'Sin rol'}
          </span>

        </div>
      </section>

      {/* Crear etiqueta */}
      {(rol === 'administrador' || rol === 'miembro') && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 px-6 py-4">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 7h.01M3 7v5c0 .5.2 1 .6 1.4l7 7a2 2 0 002.8 0l7-7a2 2 0 000-2.8l-7-7A2 2 0 0015 3H7a4 4 0 00-4 4z"
                  />
                </svg>
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Crear una etiqueta
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Elige un nombre y un color para identificarla.
                </p>
              </div>

            </div>
          </div>

          <div className="p-6">
            <FormularioCrearEtiqueta idTablero={id} />
          </div>

        </section>
      )}

      {/* Etiquetas existentes */}
      <section className="space-y-4">

        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Etiquetas existentes
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {etiquetas.length === 1
                ? '1 etiqueta registrada'
                : `${etiquetas.length} etiquetas registradas`}
            </p>
          </div>

        </div>

        {/* Estado sin etiquetas */}
        {etiquetas.length === 0 ? (

          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">

              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.7}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 7h.01M3 7v5c0 .5.2 1 .6 1.4l7 7a2 2 0 002.8 0l7-7a2 2 0 000-2.8l-7-7A2 2 0 0015 3H7a4 4 0 00-4 4z"
                />
              </svg>

            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              Todavía no hay etiquetas
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {rol === 'administrador' || rol === 'miembro'
                ? 'Crea tu primera etiqueta para organizar las tarjetas de este tablero.'
                : 'Cuando se creen etiquetas en este tablero, aparecerán aquí.'}
            </p>

          </div>

        ) : (

          /* Listado de etiquetas */
          <div className="grid gap-4 md:grid-cols-2">

            {etiquetas.map((etiqueta) => (

              <article
                key={etiqueta.id_etiqueta}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >

                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">

                  <div className="flex min-w-0 items-center gap-3">

                    <span
                      className="h-9 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: etiqueta.color }}
                    />

                    <h3 className="truncate font-semibold text-slate-900">
                      {etiqueta.nombre}
                    </h3>

                  </div>

                  <span
                    className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: `${etiqueta.color}20`,
                      color: etiqueta.color
                    }}
                  >
                    {etiqueta.nombre}
                  </span>

                </div>

                <div className="space-y-4 p-5">

                  <div className="flex items-center gap-2 text-xs text-slate-500">

                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/10"
                      style={{ backgroundColor: etiqueta.color }}
                    />

                    <span>Color:</span>

                    <span className="font-medium uppercase text-slate-700">
                      {etiqueta.color}
                    </span>

                  </div>

                  {rol === 'administrador' && (

                    <div className="space-y-3 border-t border-slate-100 pt-4">

                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Administrar etiqueta
                      </p>

                      <FormularioEditarEtiqueta
                        idTablero={id}
                        etiqueta={etiqueta}
                      />

                      <div className="flex justify-end">

                        <FormularioEliminarEtiqueta
                          idTablero={id}
                          idEtiqueta={etiqueta.id_etiqueta}
                        />

                      </div>

                    </div>

                  )}

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </div>
  )
}
