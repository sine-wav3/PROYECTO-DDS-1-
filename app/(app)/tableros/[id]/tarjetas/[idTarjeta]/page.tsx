
import Link from 'next/link'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

import { listarEtiquetas } from '../../etiquetas/actions'

import {
  listarEtiquetasTarjeta,
  listarElementos
} from './actions'

import {
  FormularioAsociarEtiqueta,
  FormularioDesasociarEtiqueta,
  FormularioCrearElemento,
  FormulariosElemento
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

  const { data: tablero } = await supabase
    .from('tablero')
    .select('id_tablero')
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

  if (error || !tarjeta) {
    notFound()
  }

  const { data: lista } = await supabase
    .from('lista')
    .select('id_lista, nombre')
    .eq('id_lista', tarjeta.id_lista)
    .eq('id_tablero', id)
    .eq('estado', 'activo')
    .maybeSingle()

  if (!lista) {
    notFound()
  }

  const { data: rol } = await supabase.rpc(
    'board_role',
    { p_board_id: id }
  )

  const puedeEditar =
    rol === 'administrador' || rol === 'miembro'

  const etiquetas = await listarEtiquetas(id)

  const asociaciones = await listarEtiquetasTarjeta(
    idTarjeta
  )

  const idsAsociados = asociaciones.map(
    (asociacion) => asociacion.id_etiqueta
  )

  const etiquetasAsociadas = etiquetas.filter(
    (etiqueta) => idsAsociados.includes(etiqueta.id_etiqueta)
  )

  const etiquetasDisponibles = etiquetas.filter(
    (etiqueta) => !idsAsociados.includes(etiqueta.id_etiqueta)
  )

  const elementos = await listarElementos(idTarjeta)

  const completados = elementos.filter(
    (elemento) => elemento.estado === 'completado'
  ).length

  const total = elementos.length

  const progreso = total > 0
    ? Math.round((completados / total) * 100)
    : 0

  return (
    <div className="space-y-6 p-4">

      <Link
        href={`/tableros/${id}`}
        className="text-blue-600 underline"
      >
        Volver al tablero
      </Link>

      <h1 className="text-3xl font-bold">
        {tarjeta.titulo}
      </h1>

      <p>Lista: {lista.nombre}</p>

      <p>{tarjeta.descripcion}</p>

      <section className="space-y-4 rounded border p-4">

        <h2 className="text-xl font-bold">
          Etiquetas de la tarjeta
        </h2>

        {etiquetasAsociadas.length === 0 && (
          <p>Esta tarjeta no tiene etiquetas.</p>
        )}

        {etiquetasAsociadas.map((etiqueta) => (
          <div
            key={etiqueta.id_etiqueta}
            className="flex items-center gap-3"
          >

            <span
              className="h-5 w-5 rounded-full"
              style={{ backgroundColor: etiqueta.color }}
            />

            <span>{etiqueta.nombre}</span>

            {puedeEditar && (
              <FormularioDesasociarEtiqueta
                idTablero={id}
                idTarjeta={idTarjeta}
                idEtiqueta={etiqueta.id_etiqueta}
              />
            )}

          </div>
        ))}

        {puedeEditar && (
          <FormularioAsociarEtiqueta
            idTablero={id}
            idTarjeta={idTarjeta}
            etiquetas={etiquetasDisponibles}
          />
        )}

      
      </section>

      {/* CHECKLIST DE LA TARJETA */}

      <section className="space-y-4 rounded border p-4">

        <h2 className="text-xl font-bold">
          Checklist
        </h2>

        <p>
          {completados} de {total} tareas completadas
          ({progreso}%)
        </p>

        {/* BARRA DE PROGRESO */}

        <div className="h-3 w-full rounded-full bg-gray-300">

          <div
            className="h-3 rounded-full bg-green-600"
            style={{ width: `${progreso}%` }}
          />

        </div>

        {/* CREAR ELEMENTOS */}

        {puedeEditar && (
          <FormularioCrearElemento
            idTablero={id}
            idTarjeta={idTarjeta}
          />
        )}

        {elementos.length === 0 && (
          <p>No hay tareas en el checklist.</p>
        )}

        {/* MOSTRAR ELEMENTOS */}

        {elementos.map((elemento) => (

          <div
            key={elemento.id_elemento}
            className="space-y-3 rounded border p-3"
          >

            <p className={
              elemento.estado === 'completado'
                ? 'line-through text-green-600'
                : ''
            }>
              {elemento.descripcion}
            </p>

            <p className="text-sm">
              Estado: {elemento.estado}
            </p>

            {puedeEditar && (
              <FormulariosElemento
                idTablero={id}
                idTarjeta={idTarjeta}
                elemento={elemento}
              />
            )}

          </div>

        ))}

      </section>

    </div>
  )
}

