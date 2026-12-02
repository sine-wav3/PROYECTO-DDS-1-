// app/(app)/tableros/page.tsx
import { createClient } from '@/utils/supabase/server'

export default async function Tableros() {
  const supabase = await createClient()
  const { data: tableros, error } = await supabase
    .from('tablero')
    .select('id_tablero, nombre, estado, creado_en')
    .eq('estado', 'activo')
    .order('creado_en', { ascending: false })

  if (error) return <p className="text-red-600">Error: {error.message}</p>

  return (
    <section>
      <h1 className="mb-3 text-lg font-semibold">Mis tableros</h1>
      {tableros && tableros.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {tableros.map((t) => (
            <li key={t.id_tablero} className="border p-3 rounded">
              <span className="font-medium">{t.nombre}</span>
              <span className="ml-2 text-xs text-slate-500">{t.estado}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-slate-500">Aún no perteneces a ningún tablero activo.</p>
      )}
    </section>
  )
}