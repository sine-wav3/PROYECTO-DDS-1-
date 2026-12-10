// app/(app)/layout.tsx
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import { cerrarSesion } from '@/app/(auth)/actions'
import { connection } from 'next/server'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const initial = user.email ? user.email.charAt(0).toUpperCase() : 'U'

  return (
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo AvanTask idéntico al prototipo */}
        <div className="flex items-center gap-6">
          <Link href="/tableros" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#4F46E5] flex items-center justify-center text-white shadow-xs group-hover:bg-[#4338CA] transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Avan<span className="text-[#4F46E5]">Task</span>
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1 border-l border-slate-200 pl-6">
            <Link
                href="/tableros"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Mis Tableros
            </Link>
          </nav>
        </div>

        {/* Usuario y botón Salir */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-full py-1 pl-1.5 pr-3">
            <div className="w-6 h-6 rounded-full bg-indigo-100 text-[#4F46E5] text-xs font-bold flex items-center justify-center">
              {initial}
            </div>
            <span className="text-xs font-medium text-slate-700 hidden sm:inline max-w-[180px] truncate">
              {user.email}
            </span>
          </div>

          <form action={cerrarSesion}>
            <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Salir
            </button>
          </form>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6">
        {children}
      </main>
    </div>
  )
}