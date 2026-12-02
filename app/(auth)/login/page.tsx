// app/(auth)/login/page.tsx
'use client'
import { useActionState } from 'react'
import Link from 'next/link'
import { iniciarSesion } from '../actions'

export default function Login() {
  const [state, formAction, isPending] = useActionState(iniciarSesion, null)
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-xl font-semibold">Iniciar sesión</h1>
      <form action={formAction} className="flex flex-col gap-3">
        <input name="correo" type="email" placeholder="Correo" required disabled={isPending} className="border p-2" />
        <input name="password" type="password" placeholder="Contraseña" required disabled={isPending} className="border p-2" />
        {state?.error && <p role="alert" className="text-red-600 text-sm">{state.error}</p>}
        <button disabled={isPending} className="bg-slate-900 text-white p-2 rounded disabled:opacity-50">
          {isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="mt-3 text-sm">¿No tienes cuenta? <Link href="/registro" className="underline">Regístrate</Link></p>
    </main>
  )
}