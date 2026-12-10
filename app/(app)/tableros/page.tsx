
import { createClient } from '@/utils/supabase/server'
import { listarTableros } from './actions'
import Link from 'next/link'

import {
  FormularioCrear,
  FormularioRenombrar,
  FormularioArchivar
} from './formularios'

export default async function TablerosPage() {
  const supabase = await createClient()
  const tableros = await listarTableros()

  const tablerosConRol = await Promise.all(
    tableros.map(async (tablero) => {
      const { data: rol, error } = await supabase
        .rpc('board_role', {
          p_board_id: tablero.id_tablero
        })

      return {
        ...tablero,
        rol: error ? null : rol
      }
    })
  )

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-6">
      <h1 className="text-3xl font-bold">
        Mis tableros
      </h1>

      <section className="space-y-4 rounded-lg border p-5">
        <h2 className="text-xl font-semibold">
          Crear nuevo tablero
        </h2>

        <FormularioCrear />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">
          Tableros activos
        </h2>

        {tablerosConRol.length === 0 && (
          <p>No tienes tableros activos.</p>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {tablerosConRol.map((tablero) => (
            <article
              key={tablero.id_tablero}
              className="space-y-4 rounded-lg border p-5"
            >
              <h3 className="text-lg font-bold">
                <Link
                  href={`/tableros/${tablero.id_tablero}`}
                  className="hover:underline text-blue-600"
                >
                  {tablero.nombre}
                </Link>
              </h3>

              <p className="text-sm text-gray-500">
                Rol: {tablero.rol ?? 'No disponible'}
              </p>

              {tablero.rol === 'administrador' && (
                <div className="space-y-4 border-t pt-4">
                  <FormularioRenombrar
                    id={tablero.id_tablero}
                    nombre={tablero.nombre}
                  />

                  <FormularioArchivar
                    id={tablero.id_tablero}
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}
