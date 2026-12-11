// app/(auth)/registro/page.tsx

'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { registrar } from '../actions'

export default function Registro() {
  const [state, formAction, isPending] = useActionState(
    registrar,
    null
  )

  return (
    <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

        {/* COLUMNA IZQUIERDA: PRESENTACIÓN */}
        <section className="flex flex-col justify-center space-y-8 lg:pr-8">

          {/* LOGO AVANTASK */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#5140F5] flex items-center justify-center shadow-sm">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                aria-hidden="true"
              >
                <path
                  d="M5 12.5L10 17L19 7"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <span className="text-sm font-bold tracking-tight text-slate-900">
              AvanTask
            </span>
          </div>

          {/* MENSAJE PRINCIPAL */}
          <div className="space-y-5">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#5140F5] uppercase">
              Organiza · Colabora · Avanza
            </p>

            <h1 className="max-w-xl text-4xl md:text-5xl font-bold tracking-tight leading-[1.13] text-[#111827]">
              Convierte tus ideas
              <br className="hidden md:block" /> en trabajo realizado.
            </h1>

            <p className="max-w-md text-sm md:text-base leading-7 text-slate-500">
              Gestiona proyectos, coordina a tu equipo y mantén
              cada tarea bajo control en un solo lugar.
            </p>
          </div>

          {/* EQUIPOS */}
          <div className="flex items-center gap-4 pt-1">
            <div className="flex items-center -space-x-2">
              <div className="w-8 h-8 rounded-full bg-[#E5E7FF] border-2 border-[#F8FAFC] flex items-center justify-center text-[9px] font-bold text-[#5140F5]">
                MC
              </div>

              <div className="w-8 h-8 rounded-full bg-[#FCECCF] border-2 border-[#F8FAFC] flex items-center justify-center text-[9px] font-bold text-[#A66A16]">
                AR
              </div>

              <div className="w-8 h-8 rounded-full bg-[#DDF3F0] border-2 border-[#F8FAFC] flex items-center justify-center text-[9px] font-bold text-[#168477]">
                JL
              </div>
            </div>

            <div className="space-y-0.5">
              <p className="text-xs font-bold text-slate-900">
                +2.400 equipos
              </p>
              <p className="text-xs text-slate-500">
                trabajan mejor con AvanTask
              </p>
            </div>
          </div>
        </section>

        {/* COLUMNA DERECHA: FORMULARIO */}
        <section className="w-full max-w-md mx-auto lg:ml-auto lg:mr-0">

          <div className="bg-white border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.05)] p-7 sm:p-9">

            {/* ENCABEZADO */}
            <div className="mb-7 space-y-1.5">
              <p className="text-[10px] font-semibold text-[#5140F5]">
                Empieza hoy
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-[#111827]">
                Crea tu cuenta
              </h2>

              <p className="text-xs text-slate-500">
                Organiza el trabajo de tu equipo en minutos.
              </p>
            </div>

            {/* FORMULARIO */}
            <form action={formAction} className="space-y-4">

              {/* NOMBRE */}
              <div className="space-y-1.5">
                <label
                  htmlFor="nombre"
                  className="block text-xs font-medium text-slate-700"
                >
                  Nombre completo
                </label>

                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  placeholder="María Costa"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  disabled={isPending}
                  className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#5140F5] focus:ring-2 focus:ring-[#5140F5]/10 disabled:opacity-50"
                />
              </div>

              {/* CORREO */}
              <div className="space-y-1.5">
                <label
                  htmlFor="correo"
                  className="block text-xs font-medium text-slate-700"
                >
                  Correo electrónico
                </label>

                <input
                  id="correo"
                  name="correo"
                  type="email"
                  placeholder="tu@empresa.com"
                  autoComplete="email"
                  required
                  disabled={isPending}
                  className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#5140F5] focus:ring-2 focus:ring-[#5140F5]/10 disabled:opacity-50"
                />
              </div>

              {/* CONTRASEÑA */}
              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-slate-700"
                >
                  Contraseña
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  disabled={isPending}
                  className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#5140F5] focus:ring-2 focus:ring-[#5140F5]/10 disabled:opacity-50"
                />
              </div>

              {/* MENSAJES */}
              {state?.error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600"
                >
                  {state.error}
                </div>
              )}

              {state?.ok && (
                <div
                  role="status"
                  className="rounded-lg border border-green-100 bg-green-50 px-3 py-2 text-xs text-green-700"
                >
                  {state.ok}
                </div>
              )}

              {/* BOTÓN */}
              <button
                type="submit"
                disabled={isPending}
                className="w-full h-10 flex items-center justify-center gap-2 rounded-lg bg-[#5140F5] text-white text-xs font-semibold shadow-sm transition hover:bg-[#4332DB] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? 'Creando cuenta...' : 'Crear cuenta'}

                {!isPending && (
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12h14m-6-6l6 6-6 6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </form>

            {/* INICIO DE SESIÓN */}
            <p className="mt-6 text-center text-[11px] text-slate-500">
              ¿Ya tienes una cuenta?{' '}
              <Link
                href="/login"
                className="font-semibold text-[#5140F5] hover:underline"
              >
                Inicia sesión
              </Link>
            </p>
          </div>
        </section>

      </div>
    </main>
  )
}
