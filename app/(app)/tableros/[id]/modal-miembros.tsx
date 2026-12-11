
'use client'

import React, { useActionState, useEffect, useRef, useState } from 'react'
import { Modal } from '@/app/components/ui/modal'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import {
  invitarMiembro,
  cambiarRolMiembro,
  quitarMiembro,
} from '../_acciones/miembros'

export type MiembroInfo = {
  id_usuario: string
  rol: 'administrador' | 'miembro' | 'observador'
  nombre: string
  correo: string
}

type Rol = 'administrador' | 'miembro' | 'observador'

const estadoInicial = { ok: false, mensaje: '' }

const roles: { valor: Rol; etiqueta: string }[] = [
  { valor: 'miembro', etiqueta: 'Miembro' },
  { valor: 'observador', etiqueta: 'Observador' },
  { valor: 'administrador', etiqueta: 'Administrador' },
]

// Selector personalizado de roles
function SelectorRol({
  value,
  onChange,
  disabled = false,
  width = 'w-full',
}: {
  value: Rol
  onChange: (rol: Rol) => void
  disabled?: boolean
  width?: string
}) {
  const [abierto, setAbierto] = useState(false)
  const contenedorRef = useRef<HTMLDivElement>(null)

  const rolActual = roles.find((rol) => rol.valor === value)

  useEffect(() => {
    function cerrarAlHacerClickFuera(event: MouseEvent) {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(event.target as Node)
      ) {
        setAbierto(false)
      }
    }

    function cerrarConEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setAbierto(false)
      }
    }

    document.addEventListener('mousedown', cerrarAlHacerClickFuera)
    document.addEventListener('keydown', cerrarConEscape)

    return () => {
      document.removeEventListener('mousedown', cerrarAlHacerClickFuera)
      document.removeEventListener('keydown', cerrarConEscape)
    }
  }, [])

  return (
    <div ref={contenedorRef} className={`relative ${width}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setAbierto((actual) => !actual)}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-all
          hover:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-100
          ${abierto ? 'border-[#4F46E5] ring-2 ring-indigo-100' : ''}
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
      >
        <span className="truncate">{rolActual?.etiqueta ?? 'Miembro'}</span>

        <svg
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            abierto ? 'rotate-180' : ''
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m6 9 6 6 6-6"
          />
        </svg>
      </button>

      {abierto && (
        <div
          role="listbox"
          aria-label="Seleccionar rol"
          className="absolute left-0 top-full z-50 mt-2 w-full min-w-[155px] overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10"
        >
          {roles.map((rol) => {
            const seleccionado = value === rol.valor

            return (
              <button
                key={rol.valor}
                type="button"
                role="option"
                aria-selected={seleccionado}
                onClick={() => {
                  onChange(rol.valor)
                  setAbierto(false)
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors
                  ${
                    seleccionado
                      ? 'bg-indigo-50 text-[#4F46E5]'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#4F46E5]'
                  }`}
              >
                {rol.etiqueta}

                {seleccionado && (
                  <svg
                    className="h-4 w-4 text-[#4F46E5]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m5 12 4 4L19 6"
                    />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// Fila individual para cambiar rol o quitar miembro
function FilaMiembro({
  idTablero,
  miembro,
  esAdmin,
  idUsuarioActual,
}: {
  idTablero: string
  miembro: MiembroInfo
  esAdmin: boolean
  idUsuarioActual: string
}) {
  const [estadoRol, accionRol, pendienteRol] = useActionState(
    cambiarRolMiembro,
    estadoInicial
  )

  const [estadoQuitar, accionQuitar, pendienteQuitar] = useActionState(
    quitarMiembro,
    estadoInicial
  )

  const [rolSeleccionado, setRolSeleccionado] = useState<Rol>(miembro.rol)

  const formularioRolRef = useRef<HTMLFormElement>(null)

  const inicial = (miembro.nombre || miembro.correo)
    .charAt(0)
    .toUpperCase()

  const esYo = miembro.id_usuario === idUsuarioActual

  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-[#4F46E5]">
            {inicial}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {miembro.nombre}{' '}
              {esYo && (
                <span className="text-xs font-normal text-slate-400">
                  (tú)
                </span>
              )}
            </p>

            <p className="truncate text-xs text-slate-500">
              {miembro.correo}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {esAdmin ? (
            <>
              <form
                ref={formularioRolRef}
                action={accionRol}
                className="w-[150px]"
              >
                <input
                  type="hidden"
                  name="id_tablero"
                  value={idTablero}
                />

                <input
                  type="hidden"
                  name="id_usuario"
                  value={miembro.id_usuario}
                />

                <input
                  type="hidden"
                  name="rol"
                  value={rolSeleccionado}
                />

                <SelectorRol
                  value={rolSeleccionado}
                  disabled={pendienteRol}
                  onChange={(nuevoRol) => {
                    setRolSeleccionado(nuevoRol)

                    setTimeout(() => {
                      formularioRolRef.current?.requestSubmit()
                    }, 0)
                  }}
                />
              </form>

              {!esYo && (
                <form
                  action={accionQuitar}
                  onSubmit={(e) => {
                    if (
                      !window.confirm(
                        `¿Quitar a ${miembro.nombre} del tablero?`
                      )
                    ) {
                      e.preventDefault()
                    }
                  }}
                >
                  <input
                    type="hidden"
                    name="id_tablero"
                    value={idTablero}
                  />

                  <input
                    type="hidden"
                    name="id_usuario"
                    value={miembro.id_usuario}
                  />

                  <button
                    type="submit"
                    disabled={pendienteQuitar}
                    title="Quitar miembro"
                    className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </form>
              )}
            </>
          ) : (
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium capitalize text-slate-600">
              {miembro.rol}
            </span>
          )}
        </div>
      </div>

      {(estadoRol.mensaje || estadoQuitar.mensaje) && (
        <p
          className={`text-xs ${
            estadoRol.ok || estadoQuitar.ok
              ? 'text-emerald-600'
              : 'text-red-600'
          }`}
        >
          {estadoRol.mensaje || estadoQuitar.mensaje}
        </p>
      )}
    </div>
  )
}

// Botón y modal principal de miembros
export function ModalMiembros({
  idTablero,
  miembros,
  esAdmin,
  idUsuarioActual,
}: {
  idTablero: string
  miembros: MiembroInfo[]
  esAdmin: boolean
  idUsuarioActual: string
}) {
  const [abierto, setAbierto] = useState(false)

  const [estadoInvitar, accionInvitar, pendienteInvitar] = useActionState(
    invitarMiembro,
    estadoInicial
  )

  const [rolInvitacion, setRolInvitacion] = useState<Rol>('miembro')

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setAbierto(true)}
      >
        <svg
          className="h-4 w-4 text-[#4F46E5]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>

        Miembros ({miembros.length})
      </Button>

      <Modal
        isOpen={abierto}
        onClose={() => setAbierto(false)}
        title="Miembros y roles del tablero"
        subtitle="Gestiona quién puede ver o editar este proyecto."
        maxWidth="lg"
      >
        <div className="space-y-5">
          {esAdmin && (
            <form
              action={accionInvitar}
              className="space-y-3 border-b border-slate-100 pb-4"
            >
              <input
                type="hidden"
                name="id_tablero"
                value={idTablero}
              />

              <input
                type="hidden"
                name="rol"
                value={rolInvitacion}
              />

              <div className="flex flex-col items-end gap-2 sm:flex-row">
                <Input
                  name="correo"
                  type="email"
                  label="Invitar por correo"
                  placeholder="companero@univalle.edu.co"
                  required
                />

                <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-44">
                  <label className="text-xs font-semibold text-slate-700">
                    Rol
                  </label>

                  <SelectorRol
                    value={rolInvitacion}
                    onChange={setRolInvitacion}
                    width="w-full"
                  />
                </div>

                <Button
                  type="submit"
                  isLoading={pendienteInvitar}
                  className="w-full shrink-0 sm:w-auto"
                >
                  Invitar
                </Button>
              </div>

              {estadoInvitar.mensaje && (
                <p
                  className={`text-xs font-medium ${
                    estadoInvitar.ok
                      ? 'text-emerald-600'
                      : 'text-red-600'
                  }`}
                >
                  {estadoInvitar.mensaje}
                </p>
              )}
            </form>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Integrantes actuales ({miembros.length})
            </h3>

            <div className="space-y-2">
              {miembros.map((miembro) => (
                <FilaMiembro
                  key={miembro.id_usuario}
                  idTablero={idTablero}
                  miembro={miembro}
                  esAdmin={esAdmin}
                  idUsuarioActual={idUsuarioActual}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  )
}
