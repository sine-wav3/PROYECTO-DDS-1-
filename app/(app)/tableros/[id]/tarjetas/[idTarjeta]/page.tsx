import Link from 'next/link'
import { connection } from 'next/server'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { listarEtiquetas } from '../../etiquetas/actions'
import SelectorResponsables from './responsables'
import { listarMiembros } from '../../../_acciones/miembros'

import {
  listarEtiquetasTarjeta,
  listarElementos,
  listarComentarios
} from './actions'
import {
  FormularioDetalleTarjeta,
  FormularioAsociarEtiqueta,
  FormularioDesasociarEtiqueta,
  FormularioCrearElemento,
  FormulariosElemento,
  SeccionComentarios
} from './formularios'

export default async function TarjetaPage({
                                            params
                                          }: {
  params: Promise<{
    id: string
    idTarjeta: string
  }>
}) {
  await connection()

  const { id, idTarjeta } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: tablero } = await supabase
      .from('tablero')
      .select('id_tablero, nombre')
      .eq('id_tablero', id)
      .eq('estado', 'activo')
      .maybeSingle()

  if (!tablero) notFound()

  const { data: tarjeta, error } = await supabase
      .from('tarjeta')
      .select('*')
      .eq('id_tarjeta', idTarjeta)
      .eq('estado_archivo', false)
      .maybeSingle()

  if (error || !tarjeta) notFound()

  const { data: lista } = await supabase
      .from('lista')
      .select('id_lista, nombre')
      .eq('id_lista', tarjeta.id_lista)
      .eq('id_tablero', id)
      .eq('estado', 'activo')
      .maybeSingle()

  if (!lista) notFound()

  const { data: rol } = await supabase.rpc('board_role', { p_board_id: id })
  const esAdmin = rol === 'administrador'
  const puedeEditar = esAdmin || rol === 'miembro'

  const [
  etiquetas,
  asociaciones,
  elementos,
  comentarios,
  miembros,
  consultaResponsables
] = await Promise.all([
  listarEtiquetas(id),
  listarEtiquetasTarjeta(idTarjeta),
  listarElementos(idTarjeta),
  listarComentarios(idTarjeta),
  listarMiembros(id),
  supabase
    .from('responsable')
    .select('id_usuario')
    .eq('id_tarjeta', idTarjeta)
])

if (consultaResponsables.error) {
  throw consultaResponsables.error
}

const idsResponsables = (
  consultaResponsables.data ?? []
).map(responsable => responsable.id_usuario)

  const idsAsociados = asociaciones.map((a) => a.id_etiqueta)
  const etiquetasAsociadas = etiquetas.filter((e) => idsAsociados.includes(e.id_etiqueta))
  const etiquetasDisponibles = etiquetas.filter((e) => !idsAsociados.includes(e.id_etiqueta))

  const completados = elementos.filter((e) => e.estado === 'completado').length
  const total = elementos.length
  const progreso = total > 0 ? Math.round((completados / total) * 100) : 0

  const hoy = new Date().toISOString().split('T')[0]
  const estaVencida =
      Boolean(tarjeta.fecha_vencimiento) &&
      !tarjeta.estado_completado &&
      tarjeta.fecha_vencimiento < hoy

  return (
      <div className="max-w-3xl mx-auto">
      {/* ⋆˙⟡ contenedor estilo modal del prototipo avantask */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-lg overflow-hidden">
        {/* cabecera del modal */}
          <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 bg-slate-50/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>{tablero.nombre}</span>
              <span>/</span>
              <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-[#4F46E5] font-semibold">
                {lista.nombre}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900">{tarjeta.titulo}</h1>
          </div>

          <Link
              href={`/tableros/${id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              title="Cerrar y volver al tablero"
          >
            ✕ Volver al tablero
          </Link>
        </div>

        <div className="p-6 space-y-7">
          {/* .✦ ݁˖ edición de título, fecha de vencimiento y descripción */}
          <section>
            <FormularioDetalleTarjeta
                idTablero={id}
                idTarjeta={idTarjeta}
                titulo={tarjeta.titulo}
                descripcion={tarjeta.descripcion}
                fechaVencimiento={tarjeta.fecha_vencimiento}
                estaVencida={estaVencida}
                puedeEditar={puedeEditar}
            />
          </section>

          <SelectorResponsables
            idTablero={id}
            idTarjeta={idTarjeta}
            miembros={miembros}
            idsResponsables={idsResponsables}
            puedeEditar={puedeEditar}
          />

          {/* ✮⋆˙ etiquetas */}
          <section className="pt-5 border-t border-slate-100 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Etiquetas
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {etiquetasAsociadas.length === 0 && (
                  <span className="text-xs text-slate-400">Sin etiquetas asignadas</span>
              )}

              {etiquetasAsociadas.map((etiqueta) => (
                  <span
                      key={etiqueta.id_etiqueta}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-white shadow-2xs"
                      style={{ backgroundColor: etiqueta.color }}
                  >
                  {etiqueta.nombre}
                    {puedeEditar && (
                        <FormularioDesasociarEtiqueta
                            idTablero={id}
                            idTarjeta={idTarjeta}
                            idEtiqueta={etiqueta.id_etiqueta}
                        />
                    )}
                </span>
              ))}
            </div>

            {puedeEditar && etiquetasDisponibles.length > 0 && (
                <FormularioAsociarEtiqueta
                    idTablero={id}
                    idTarjeta={idTarjeta}
                    etiquetas={etiquetasDisponibles}
                />
            )}
          </section>

          {/* ⋆˙⟡ checklist con barra de progreso */}
          <section className="pt-5 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Lista de verificación
              </h2>
              <span className="text-xs font-bold text-[#4F46E5]">
                {completados}/{total} ({progreso}%)
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                  className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
                  style={{ width: `${progreso}%` }}
              />
            </div>

            {puedeEditar && (
                <FormularioCrearElemento idTablero={id} idTarjeta={idTarjeta} />
            )}

            <div className="space-y-2 pt-1">
              {elementos.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No hay tareas en el checklist.</p>
              ) : (
                  elementos.map((elemento) => (
                      <FormulariosElemento
                          key={elemento.id_elemento}
                          idTablero={id}
                          idTarjeta={idTarjeta}
                          elemento={elemento}
                          puedeEditar={puedeEditar}
                      />
                  ))
              )}
            </div>
          </section>

          {/* .✦ ݁˖ comentarios */}
          <section className="pt-5 border-t border-slate-100 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Comentarios ({comentarios.length})
            </h2>
            <SeccionComentarios
                idTablero={id}
                idTarjeta={idTarjeta}
                comentarios={comentarios}
                puedeEditar={puedeEditar}
                idUsuarioActual={user.id}
                esAdmin={esAdmin}
            />
          </section>
        </div>
      </div>
    </div>
  )
}