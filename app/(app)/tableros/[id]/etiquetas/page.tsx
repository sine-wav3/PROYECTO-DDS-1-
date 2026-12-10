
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
    <div className="space-y-6 p-4">

      <Link
        href={`/tableros/${id}`}
        className="text-blue-600 underline"
      >
        Volver al tablero
      </Link>

      <h1 className="text-3xl font-bold">
        Etiquetas de {tablero.nombre}
      </h1>

      <p>Rol: {rol}</p>

      {(rol === 'administrador' || rol === 'miembro') && (
        <section className="space-y-3 rounded border p-4">

          <h2 className="text-xl font-semibold">
            Crear etiqueta
          </h2>

          <FormularioCrearEtiqueta idTablero={id} />

        </section>
      )}

      <h2 className="text-xl font-semibold">
        Etiquetas existentes
      </h2>

      {etiquetas.length === 0 && (
        <p>No hay etiquetas registradas.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">

        {etiquetas.map((etiqueta) => (
          <section
            key={etiqueta.id_etiqueta}
            className="space-y-4 rounded-lg border p-4"
          >

            <div className="flex items-center gap-3">

              <span
                className="h-5 w-5 rounded-full"
                style={{ backgroundColor: etiqueta.color }}
              />

              <h3 className="font-bold">
                {etiqueta.nombre}
              </h3>

            </div>

            <p>Color: {etiqueta.color}</p>

            {rol === 'administrador' && (
              <>
                <FormularioEditarEtiqueta
                  idTablero={id}
                  etiqueta={etiqueta}
                />

                <FormularioEliminarEtiqueta
                  idTablero={id}
                  idEtiqueta={etiqueta.id_etiqueta}
                />
              </>
            )}

          </section>
        ))}

      </div>

    </div>
  )
}
