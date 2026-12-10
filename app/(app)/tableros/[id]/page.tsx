
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { listarListas } from './actions'

import {
  FormularioCrearLista,
  FormulariosLista
} from './formularios'

export default async function TableroPage({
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

  const listas = await listarListas(id)

  const listasIds = listas.map(
    (lista) => lista.id_lista
  )

  const tarjetas = listasIds.length > 0
    ? await supabase
        .from('tarjeta')
        .select('id_tarjeta, id_lista, titulo, posicion')
        .in('id_lista', listasIds)
        .eq('estado_archivo', false)
        .order('posicion')
    : { data: [], error: null }
  if (tarjetas.error) {
    throw tarjetas.error
  }  
  

  return (
    <div className="space-y-6 p-4">

      <Link
        href="/tableros"
        className="text-blue-600 underline"
      >
        Volver a mis tableros
      </Link>

      <h1 className="text-3xl font-bold">
        {tablero.nombre}
      </h1>

      <p>Rol: {rol}</p>
      
      <div className="flex flex-wrap gap-3">

      <Link
        href={`/tableros/${id}/etiquetas`}
        className="inline-block rounded bg-purple-600 px-4 py-2 text-white"
      >
        Gestionar etiquetas
      </Link>

      <Link
        href={`/tableros/${id}/historial`}
        className="inline-block rounded bg-blue-600 px-4 py-2 text-white"
      >
        Ver historial
      </Link>

</div>

      {rol === 'administrador' && (
        <section className="space-y-3 rounded border p-4">
          <h2 className="text-xl font-semibold">
            Crear lista
          </h2>

          <FormularioCrearLista idTablero={id} />
        </section>
      )}

      {listas.length === 0 && (
        <p>Este tablero todavía no tiene listas activas.</p>
      )}

      <div className="flex items-start gap-4 overflow-x-auto pb-4">

        {listas.map((lista) => (
          <section
            key={lista.id_lista}
            className="w-72 shrink-0 space-y-4 rounded-lg border p-4"
            
          >

            <h2 className="text-xl font-bold">
              {lista.nombre}
            </h2>

            <p className="text-sm">
              Posición: {lista.posicion}
            </p>

            <p className="text-sm">
              Límite WIP: {lista.wip_limite ?? 'Sin límite'}
            </p>

            <div className="space-y-2">

                {(tarjetas.data ?? [])
                .filter(
                (tarjeta) => tarjeta.id_lista === lista.id_lista
                )
                .map((tarjeta) => (
                <Link
                    key={tarjeta.id_tarjeta}
                    href={`/tableros/${id}/tarjetas/${tarjeta.id_tarjeta}`}
                    className="block rounded border p-3 hover:bg-gray-500/10"
                >
                    {tarjeta.titulo}
                </Link>
                ))}

            </div>

            {rol === 'administrador' && (
              <FormulariosLista
                idTablero={id}
                idLista={lista.id_lista}
                nombre={lista.nombre}
                posicion={Number(lista.posicion)}
                wip={lista.wip_limite}
              />
            )}

          </section>
        ))}

      </div>

    </div>
  )
}
