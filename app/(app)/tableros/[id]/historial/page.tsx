import Link from 'next/link'
import { connection } from 'next/server'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { listarHistorial } from './actions'
import { EmptyState } from '@/app/components/ui/empty-state'

function formatearFecha(fecha: string) {
    return new Date(fecha).toLocaleString('es-CO', {
        timeZone: 'America/Bogota',
        dateStyle: 'medium',
        timeStyle: 'short'
    })
}

function formatearTipo(tipo: string) {
    return tipo.replaceAll('_', ' ')
}

export default async function HistorialPage({
                                                params,
                                                searchParams
                                            }: {
    params: Promise<{ id: string }>
    searchParams: Promise<{ pagina?: string }>
}) {
    await connection()

    const { id } = await params
    const parametros = await searchParams
    const numeroPagina = Number(parametros.pagina ?? '1')

    const pagina =
        Number.isSafeInteger(numeroPagina) &&
        numeroPagina > 0 &&
        numeroPagina <= 1000000
            ? numeroPagina
            : 1

    const supabase = await createClient()

    const { data: tablero, error } = await supabase
        .from('tablero')
        .select('id_tablero, nombre, estado')
        .eq('id_tablero', id)
        .maybeSingle()

    if (error || !tablero) notFound()

    const historial = await listarHistorial(id, pagina)

    if (pagina > historial.totalPaginas) {
        redirect(`/tableros/${id}/historial?pagina=${historial.totalPaginas}`)
    }

    // resolver nombres de usuarios que aparecen en el historial
    const idsUsuarios = [
        ...new Set(
            historial.registros
                .map((r) => r.id_usuario)
                .filter((uid): uid is string => Boolean(uid))
        )
    ]

    const { data: usuarios } = idsUsuarios.length > 0
        ? await supabase
            .from('usuario')
            .select('id_usuario, nombre, correo')
            .in('id_usuario', idsUsuarios)
        : { data: [] }

    const mapaUsuarios = new Map(
        (usuarios ?? []).map((u) => [u.id_usuario, u.nombre || u.correo])
    )

    return (
        <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/35 backdrop-blur-[1px]">
      {/* ⋆˙⟡ panel lateral derecho estilo avantask */}
            <aside className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* cabecera fija del drawer */}
                <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#4F46E5]" />
              <h1 className="text-base font-bold text-slate-900">
                Historial de actividad
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {tablero.nombre} · {historial.total} registros
            </p>
          </div>

          <Link
              href={`/tableros/${id}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors"
              title="Cerrar panel"
          >
            ✕
          </Link>
        </div>

                {/* lista cronológica con scroll */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {historial.registros.length === 0 ? (
              <EmptyState
                  title="Sin actividad reciente"
                  description="Aquí aparecerán los movimientos, cambios y comentarios del tablero."
              />
          ) : (
              <div className="relative border-l-2 border-indigo-100 ml-3 space-y-5">
              {historial.registros.map((registro) => {
                  const nombreAutor = registro.id_usuario
                      ? mapaUsuarios.get(registro.id_usuario) ?? 'Usuario'
                      : 'Sistema'
                  const inicial = nombreAutor.charAt(0).toUpperCase()

                  return (
                      <article key={registro.id_registro} className="relative pl-6">
                    {/* bolita avatar en la línea de tiempo */}
                          <div className="absolute -left-[13px] top-0.5 w-6 h-6 rounded-full bg-indigo-100 text-[#4F46E5] border-2 border-white font-bold text-[10px] flex items-center justify-center shadow-2xs">
                      {inicial}
                    </div>

                    <div className="rounded-xl bg-slate-50/80 border border-slate-200/70 p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {nombreAutor}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] shrink-0">
                          {formatearTipo(registro.tipo_accion)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-700 leading-relaxed">
                        {registro.descripcion_accion}
                      </p>

                      <p className="text-[11px] text-slate-400 pt-0.5">
                        {formatearFecha(registro.fecha)}
                      </p>
                    </div>
                  </article>
                  )
              })}
            </div>
          )}
        </div>

                {/* paginación fija abajo */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs">
          {pagina > 1 ? (
              <Link
                  href={`/tableros/${id}/historial?pagina=${pagina - 1}`}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
              ← Anterior
            </Link>
          ) : (
              <span className="px-3 py-1.5 rounded-lg border border-slate-100 bg-slate-100/50 text-slate-400">
              ← Anterior
            </span>
          )}

                    <span className="font-medium text-slate-600">
            Página {pagina} de {historial.totalPaginas}
          </span>

                    {pagina < historial.totalPaginas ? (
                        <Link
                            href={`/tableros/${id}/historial?pagina=${pagina + 1}`}
                            className="px-3 py-1.5 rounded-lg bg-[#4F46E5] font-semibold text-white hover:bg-[#4338CA] transition-colors"
                        >
              Siguiente →
            </Link>
                    ) : (
                        <span className="px-3 py-1.5 rounded-lg bg-slate-100/50 text-slate-400">
              Siguiente →
            </span>
                    )}
        </div>
      </aside>
    </div>
    )
}