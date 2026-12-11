// app/(auth)/recuperar-contrasena/page.tsx
'use client'
import { useActionState } from 'react'
import Link from 'next/link'
import { recuperarContrasena } from '../actions'

export default function RecuperarContrasena() {
  const [state, formAction, isPending] = useActionState(
    recuperarContrasena,
    null
  )

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-8 text-center">
          <Link
            href="/login"
            className="text-2xl font-bold tracking-tight text-violet-700"
          >
            AvanTask
          </Link>

          <h1 className="mt-6 text-2xl font-bold text-slate-900">
            Recuperar contraseña
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Ingresa el correo electrónico asociado a tu cuenta.
            Te enviaremos un enlace para restablecer tu contraseña.
          </p>
        </div>

        <form action={formAction} className="flex flex-col gap-5">
          <div>
            <label
              htmlFor="correo"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Correo electrónico
            </label>

            <input
              id="correo"
              name="correo"
              type="email"
              placeholder="ejemplo@correo.com"
              required
              disabled={isPending}
              autoComplete="email"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-violet-600 focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
            />
          </div>

          {state?.error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {state.error}
            </p>
          )}

          {state?.ok && (
            <p
              role="status"
              className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              {state.ok}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-lg bg-violet-700 px-4 py-3 font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? 'Enviando...' : 'Enviar enlace de recuperación'}
          </button>
        </form>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-violet-700 transition hover:text-violet-900"
          >
            Volver al inicio de sesión
          </Link>
        </div>
      </section>
    </main>
  )
}
