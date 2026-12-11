
'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { actualizarContrasena } from '../actions'

export default function ActualizarContrasena() {
  const [state, formAction, isPending] = useActionState(
    actualizarContrasena,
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
            Nueva contraseña
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            Ingresa y confirma tu nueva contraseña para recuperar el acceso
            a tu cuenta.
          </p>
        </div>

        <form action={formAction} className="flex flex-col gap-5">
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
              Nueva contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              minLength={8}
              maxLength={72}
              required
              disabled={isPending || Boolean(state?.ok)}
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
            />
          </div>

          <div>
            <label htmlFor="confirmarPassword" className="mb-2 block text-sm font-medium text-slate-700">
              Confirmar contraseña
            </label>
            <input
              id="confirmarPassword"
              name="confirmarPassword"
              type="password"
              minLength={8}
              maxLength={72}
              required
              disabled={isPending || Boolean(state?.ok)}
              autoComplete="new-password"
              placeholder="Repite tu contraseña"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100 disabled:opacity-50"
            />
          </div>

          {state?.error && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {state.error}
            </p>
          )}

          {state?.ok && (
            <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
              {state.ok}
            </p>
          )}

          {!state?.ok && (
            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-lg bg-violet-700 px-4 py-3 font-semibold text-white transition hover:bg-violet-800 disabled:opacity-50"
            >
              {isPending ? 'Actualizando...' : 'Guardar nueva contraseña'}
            </button>
          )}
        </form>

        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-violet-700 hover:text-violet-900"
          >
            Volver al inicio de sesión
          </Link>
        </div>
      </section>
    </main>
  )
}
