
import { createClient } from '@/utils/supabase/server'
import { listarTableros } from './actions'
import { listarMiembros } from './[id]/actions'
import { FormularioCrear } from './formularios'
import { ListadoTableros } from './listado-tableros'

export default async function TablerosPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const tableros = await listarTableros()

  const tablerosConDatos = await Promise.all(
    tableros.map(async (tablero) => {
      const [{ data: rol, error }, miembros] = await Promise.all([
        supabase.rpc('board_role', {
          p_board_id: tablero.id_tablero,
        }),
        listarMiembros(tablero.id_tablero),
      ])

      return {
        ...tablero,
        rol: error ? null : rol,
        miembros,
      }
    })
  )

  return (
    <main className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4F46E5]">
            Espacio de trabajo
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Mis tableros
          </h1>

          <p className="text-sm text-slate-500">
            Todo el trabajo de tu equipo, de un vistazo.
          </p>
        </div>

        <FormularioCrear />
      </section>

      <ListadoTableros
        tableros={tablerosConDatos}
        idUsuarioActual={user?.id ?? ''}
      />
    </main>
  )
}
