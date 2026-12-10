
import Link from 'next/link'
import { connection } from 'next/server'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

import { listarHistorial } from './actions'

// formatear fecha para colombia y que quede bien

function formatearFecha(fecha: string) {

  return new Date(fecha).toLocaleString('es-CO', {
    timeZone: 'America/Bogota',
    dateStyle: 'medium',
    timeStyle: 'medium'
  })
}

// formatear tipo de accion

function formatearTipo(tipo: string) {

  return tipo.replaceAll('_', ' ')
}

// pagina del historial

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

  // consultar tablero

  const { data: tablero, error } = await supabase
    .from('tablero')
    .select('id_tablero, nombre, estado')
    .eq('id_tablero', id)
    .maybeSingle()

  if (error || !tablero) {
    notFound()
  }

  // consultar historial

  const historial = await listarHistorial(
    id,
    pagina
  )

  if (pagina > historial.totalPaginas) {
    redirect(
      `/tableros/${id}/historial?pagina=${historial.totalPaginas}`
    )
  }

  return (
    <div className="space-y-6 p-4">

      {/* VOLVER */}

      <Link
        href={`/tableros/${id}`}
        className="text-blue-600 underline"
      >
        Volver al tablero
      </Link>

      {/* ENCABEZADO */}

      <h1 className="text-3xl font-bold">
        Historial de actividades
      </h1>

      <p className="text-lg">
        Tablero: {tablero.nombre}
      </p>

      <p>
        Estado: {tablero.estado}
      </p>

      <p>
        Total de actividades: {historial.total}
      </p>

      {/* HISTORIAL VACIO */}

      {historial.registros.length === 0 && (
        <p>No hay actividades registradas.</p>
      )}

      {/* REGISTROS */}

      <div className="space-y-3">

        {historial.registros.map((registro) => (

          <article
            key={registro.id_registro}
            className="space-y-2 rounded-lg border p-4"
          >

            <h2 className="font-bold capitalize text-blue-600">
              {formatearTipo(registro.tipo_accion)}
            </h2>

            <p>
              {registro.descripcion_accion}
            </p>

            <p className="break-all text-sm text-gray-500">
              Usuario: {
                registro.id_usuario ?? 'Usuario eliminado'
              }
            </p>

            <p className="text-sm text-gray-500">
              {formatearFecha(registro.fecha)}
            </p>

          </article>

        ))}

      </div>

      {/* PAGINACION */}

      <div className="flex items-center justify-between gap-4">

        {pagina > 1 ? (

          <Link
            href={`/tableros/${id}/historial?pagina=${pagina - 1}`}
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Anterior
          </Link>

        ) : (

          <span className="rounded bg-gray-300 px-4 py-2 text-gray-600">
            Anterior
          </span>

        )}

        <p>
          Página {pagina} de {historial.totalPaginas}
        </p>

        {pagina < historial.totalPaginas ? (

          <Link
            href={`/tableros/${id}/historial?pagina=${pagina + 1}`}
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Siguiente
          </Link>

        ) : (

          <span className="rounded bg-gray-300 px-4 py-2 text-gray-600">
            Siguiente
          </span>

        )}

      </div>

    </div>
  )
}
