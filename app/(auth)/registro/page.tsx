// app/(auth)/registro/page.tsx
'use client'
import { useActionState } from 'react'
import Link from 'next/link'
import { registrar } from '../actions'

export default function Registro() {
  const [state, formAction, isPending] = useActionState(registrar, null)
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-xl font-semibold">Crear cuenta</h1>
      <form action={formAction} className="flex flex-col gap-3">
        <input name="nombre"     placeholder="Nombre completo" required disabled={isPending} className="border p-2" />
        <input name="correo" type="email" placeholder="Correo"   required disabled={isPending} className="border p-2" />
        <input name="password" type="password" placeholder="Contraseña (mín. 8)" minLength={8} required disabled={isPending} className="border p-2" />
        {state?.error && <p role="alert" className="text-red-600 text-sm">{state.error}</p>}
        {state?.ok && <p className="text-green-700 text-sm">{state.ok}</p>}
        <button disabled={isPending} className="bg-slate-900 text-white p-2 rounded disabled:opacity-50">
          {isPending ? 'Creando…' : 'Registrarme'}
        </button>
      </form>
      <p className="mt-3 text-sm">¿Ya tienes cuenta? <Link href="/login" className="underline">Inicia sesión</Link></p>
    </main>
  )
}