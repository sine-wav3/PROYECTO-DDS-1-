import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { listarListas, listarMiembros } from './actions'
import { ModalMiembros } from './modal-miembros'
import {
    ModalCrearLista,
    ModalConfigurarLista,
    ModalCrearTarjeta
} from './formularios'
import { EmptyState } from '@/app/components/ui/empty-state'

export default async function TableroPage({
                                              params
                                          }: {
    params: Promise<{ id: string }>
}) {
    await connection()

    const { id } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: tablero, error } = await supabase
        .from('tablero')
        .select('id_tablero, nombre, estado')
        .eq('id_tablero', id)
        .eq('estado', 'activo')
        .maybeSingle()

    if (error || !tablero) {
        notFound()
    }

    const { data: rol } = await supabase.rpc('board_role', {
        p_board_id: id
    })

    const esAdmin = rol === 'administrador'
    const puedeEditar = rol === 'administrador' || rol === 'miembro'

    const [listas, miembros] = await Promise.all([
        listarListas(id),
        listarMiembros(id)
    ])

    const listasIds = listas.map((lista) => lista.id_lista)

    const tarjetas = listasIds.length > 0
        ? await supabase
            .from('tarjeta')
            .select('id_tarjeta, id_lista, titulo, descripcion, fecha_vencimiento, posicion, estado_completado')
            .in('id_lista', listasIds)
            .eq('estado_archivo', false)
            .order('posicion')
        : { data: [], error: null }

    if (tarjetas.error) {
        throw tarjetas.error
    }

    const hoy = new Date().toISOString().split('T')[0]

    return (
        <div className="space-y-6">
      {/* ⋆˙⟡ cabecera del tablero estilo avantask */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link href="/tableros" className="hover:text-[#4F46E5] transition-colors">
              Mis tableros
            </Link>
            <span>/</span>
            <span className="text-slate-700 font-medium truncate">{tablero.nombre}</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              {tablero.nombre}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-[#4F46E5] border border-indigo-100 capitalize">
              {rol ?? 'observador'}
            </span>
          </div>
        </div>

                {/* .✦ ݁˖ botones de acción del tablero */}
                <div className="flex flex-wrap items-center gap-2.5">
          <ModalMiembros
              idTablero={id}
              miembros={miembros}
              esAdmin={esAdmin}
              idUsuarioActual={user.id}
          />

          <Link
              href={`/tableros/${id}/etiquetas`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            Etiquetas
          </Link>

          <Link
              href={`/tableros/${id}/historial`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4F46E5] text-xs font-medium text-white hover:bg-[#4338CA] shadow-2xs transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Historial
          </Link>
        </div>
      </div>

            {/* ✮⋆˙ estado vacío si no hay listas */}
            {listas.length === 0 && (
                <EmptyState
                    title="Este tablero aún no tiene listas"
                    description={
                        esAdmin
                            ? 'Crea tu primera columna (ej. Pendiente, En curso, Hecho) para empezar a organizar tareas.'
                            : 'El administrador del tablero todavía no ha creado columnas de trabajo.'
                    }
                    action={esAdmin ? <ModalCrearLista idTablero={id} /> : undefined}
                />
            )}

            {/* ⋆˙⟡ columnas kanban horizontales */}
            {listas.length > 0 && (
                <div className="flex items-start gap-4 overflow-x-auto pb-6 min-h-[65vh]">
          {listas.map((lista) => {
              const tarjetasLista = (tarjetas.data ?? []).filter(
                  (t) => t.id_lista === lista.id_lista
              )
              const totalTarjetas = tarjetasLista.length
              const tieneWip = lista.wip_limite !== null && lista.wip_limite !== undefined
              const wipLleno = tieneWip && totalTarjetas >= lista.wip_limite!

              return (
                  <section
                      key={lista.id_lista}
                      className="w-76 shrink-0 rounded-2xl bg-slate-100/90 border border-slate-200/80 p-3.5 flex flex-col gap-3"
                  >
                {/* cabecera de la lista con contador wip */}
                      <div className="flex items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <h2 className="text-sm font-bold text-slate-800 truncate">
                      {lista.nombre}
                    </h2>
                    <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            wipLleno
                                ? 'bg-red-100 text-red-700 border border-red-200'
                                : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                        title={tieneWip ? `Límite WIP: ${lista.wip_limite}` : 'Total de tarjetas'}
                    >
                      {tieneWip ? `${totalTarjetas}/${lista.wip_limite}` : totalTarjetas}
                    </span>
                  </div>

                          {esAdmin && (
                              <ModalConfigurarLista
                                  idTablero={id}
                                  idLista={lista.id_lista}
                                  nombre={lista.nombre}
                                  posicion={Number(lista.posicion)}
                                  wip={lista.wip_limite}
                              />
                          )}
                </div>

                      {/* tarjetas de la lista */}
                      <div className="space-y-2.5">
                  {tarjetasLista.map((tarjeta) => {
                      const estaVencida =
                          Boolean(tarjeta.fecha_vencimiento) &&
                          !tarjeta.estado_completado &&
                          tarjeta.fecha_vencimiento! < hoy

                      return (
                          <Link
                              key={tarjeta.id_tarjeta}
                              href={`/tableros/${id}/tarjetas/${tarjeta.id_tarjeta}`}
                              className={`block rounded-xl bg-white p-3.5 border transition-all shadow-2xs hover:shadow-md hover:-translate-y-0.5 ${
                                  estaVencida
                                      ? 'border-red-300 bg-red-50/30'
                                      : 'border-slate-200/90 hover:border-indigo-300'
                              }`}
                          >
                        <p className="text-sm font-semibold text-slate-900 leading-snug">
                          {tarjeta.titulo}
                        </p>

                              {tarjeta.descripcion && (
                                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                            {tarjeta.descripcion}
                          </p>
                              )}

                              {tarjeta.fecha_vencimiento && (
                                  <div className="mt-2.5 flex items-center gap-1.5">
                            <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                    estaVencida
                                        ? 'bg-red-100 text-red-700'
                                        : tarjeta.estado_completado
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-slate-100 text-slate-600'
                                }`}
                            >
                              📅 {tarjeta.fecha_vencimiento}
                                {estaVencida && ' · Vencida'}
                            </span>
                          </div>
                              )}
                      </Link>
                      )
                  })}
                </div>

                      {/* botón añadir tarjeta (visible para admin y miembro) */}
                      {puedeEditar && (
                          <ModalCrearTarjeta
                              idTablero={id}
                              idLista={lista.id_lista}
                              nombreLista={lista.nombre}
                              bloqueadoPorWip={wipLleno}
                          />
                      )}
              </section>
              )
          })}

                    {esAdmin && <ModalCrearLista idTablero={id} />}
        </div>
            )}
    </div>
    )
}