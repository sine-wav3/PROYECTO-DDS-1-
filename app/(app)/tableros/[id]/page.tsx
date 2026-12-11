
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { listarListas, listarMiembros } from './actions'
import { ModalMiembros } from './modal-miembros'
import { ModalCrearLista } from './formularios'
import TableroKanban from './tablero-kanban'
import { EmptyState } from '@/app/components/ui/empty-state'
import { listarEtiquetas } from './etiquetas/actions'

export default async function TableroPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await connection()

  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Consultar tablero
  const { data: tablero, error } = await supabase
    .from('tablero')
    .select('id_tablero, nombre, estado')
    .eq('id_tablero', id)
    .eq('estado', 'activo')
    .maybeSingle()

  if (error || !tablero) {
    notFound()
  }

  // Consultar rol del usuario
  const { data: rol } = await supabase.rpc('board_role', {
    p_board_id: id,
  })

  const esAdmin = rol === 'administrador'
  const puedeEditar = rol === 'administrador' || rol === 'miembro'

  // Consultar listas y miembros
  const [listas, miembros, etiquetas] = await Promise.all([
    listarListas(id),
    listarMiembros(id),
    listarEtiquetas(id),
  ])

  // Consultar tarjetas de las listas activas
  const listasIds = listas.map((lista) => lista.id_lista)

  const tarjetas =
    listasIds.length > 0
      ? await supabase
          .from('tarjeta')
          .select(`
            id_tarjeta,
            id_lista,
            titulo,
            descripcion,
            fecha_vencimiento,
            posicion,
            estado_completado,
            tarjeta_etiqueta (
              etiqueta (
                id_etiqueta,
                nombre,
                color
              )
            ),
            responsable (
              id_usuario,
              usuario (
                nombre
              )
            )
          `)
          .in('id_lista', listasIds)
          .eq('estado_archivo', false)
          .order('posicion')
      : { data: [], error: null }

  if (tarjetas.error) {
    throw tarjetas.error
  }

  const tarjetasIniciales = (tarjetas.data ?? []).map(tarjeta => ({
  ...tarjeta,

  etiquetas: tarjeta.tarjeta_etiqueta.flatMap(relacion => {
    const etiqueta = Array.isArray(relacion.etiqueta)
      ? relacion.etiqueta[0]
      : relacion.etiqueta

    return etiqueta ? [etiqueta] : []
  }),

  responsables: tarjeta.responsable.map(relacion => {
    const usuario = Array.isArray(relacion.usuario)
      ? relacion.usuario[0]
      : relacion.usuario

    return {
      id_usuario: relacion.id_usuario,
      nombre: usuario?.nombre ?? 'Usuario'
    }
  })
}))
  const hoy = new Date().toISOString().split('T')[0]

  // Identificador que cambia cuando se actualizan las tarjetas
  const claveTablero = JSON.stringify(tarjetasIniciales)

  return (
    <div className="space-y-6">
      {/* Cabecera del tablero */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Link
              href="/tableros"
              className="hover:text-[#4F46E5] transition-colors"
            >
              Mis tableros
            </Link>

            <span>/</span>

            <span className="text-slate-700 font-medium truncate">
              {tablero.nombre}
            </span>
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

        {/* Botones de acción */}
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
            <svg
              className="w-3.5 h-3.5 text-slate-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
            </svg>
            Etiquetas
          </Link>

          <Link
            href={`/tableros/${id}/historial`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4F46E5] text-xs font-medium text-white hover:bg-[#4338CA] shadow-2xs transition-colors"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Historial
          </Link>
        </div>
      </div>

      {/* Estado vacío cuando no existen listas */}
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

      {/* Tablero Kanban */}
      {listas.length > 0 && (
      <TableroKanban
        key={claveTablero}
        idTablero={id}
        listas={listas}
        tarjetasIniciales={tarjetasIniciales}
        puedeEditar={puedeEditar}
        esAdmin={esAdmin}
        hoy={hoy}
        miembros={miembros}
        etiquetas={etiquetas}
      />
    )}
    </div>
  )
}
