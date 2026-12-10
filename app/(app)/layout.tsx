// app/(app)/layout.tsx
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { cerrarSesion } from '@/app/(auth)/actions'
import { connection } from 'next/server'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()   // ✅ autoridad: verifica firma
  if (!user) redirect('/login')                              // doble red junto al proxy

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b p-3">
        <Link href="/tableros" className="font-semibold">Kanban · Desarrollo de Software 1</Link>
        <nav className="flex items-center gap-3 text-sm">
          <span className="text-slate-500">{user.email}</span>
          <form action={cerrarSesion}>
            <button className="border px-2 py-1 rounded">Salir</button>
          </form>
        </nav>
      </header>
      <main className="p-4">{children}</main>
    </div>
  )
}