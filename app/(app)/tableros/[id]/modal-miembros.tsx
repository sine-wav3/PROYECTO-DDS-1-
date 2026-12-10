'use client'

import React, { useActionState, useState } from 'react'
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

const estadoInicial = { ok: false, mensaje: '' }

// ⋆˙⟡ fila individual para cambiar rol o quitar miembro
function FilaMiembro({
	                     idTablero,
	                     miembro,
	                     esAdmin,
	                     idUsuarioActual
                     }: {
	idTablero: string
	miembro: MiembroInfo
	esAdmin: boolean
	idUsuarioActual: string
}) {
	const [estadoRol, accionRol, pendienteRol] = useActionState(cambiarRolMiembro, estadoInicial)
	const [estadoQuitar, accionQuitar, pendienteQuitar] = useActionState(quitarMiembro, estadoInicial)

	const inicial = (miembro.nombre || miembro.correo).charAt(0).toUpperCase()
	const esYo = miembro.id_usuario === idUsuarioActual

	return (
		<div className="flex flex-col gap-1.5 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200/80">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-indigo-100 text-[#4F46E5] font-bold text-xs flex items-center justify-center shrink-0">
            {inicial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {miembro.nombre} {esYo && <span className="text-xs font-normal text-slate-400">(tú)</span>}
            </p>
            <p className="text-xs text-slate-500 truncate">{miembro.correo}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {esAdmin ? (
	          <>
              <form action={accionRol} className="flex items-center gap-1">
                <input type="hidden" name="id_tablero" value={idTablero} />
                <input type="hidden" name="id_usuario" value={miembro.id_usuario} />
                <select
	                name="rol"
	                defaultValue={miembro.rol}
	                disabled={pendienteRol}
	                onChange={(e) => e.currentTarget.form?.requestSubmit()}
	                aria-label={`Rol de ${miembro.nombre}`}
	                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-[#4F46E5] focus:outline-none cursor-pointer"
                >
                  <option value="administrador">Administrador</option>
                  <option value="miembro">Miembro</option>
                  <option value="observador">Observador</option>
                </select>
              </form>

		          {!esYo && (
			          <form
				          action={accionQuitar}
				          onSubmit={(e) => {
					          if (!window.confirm(`¿Quitar a ${miembro.nombre} del tablero?`)) {
						          e.preventDefault()
					          }
				          }}
			          >
                  <input type="hidden" name="id_tablero" value={idTablero} />
                  <input type="hidden" name="id_usuario" value={miembro.id_usuario} />
                  <button
	                  type="submit"
	                  disabled={pendienteQuitar}
	                  title="Quitar miembro"
	                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </form>
		          )}
            </>
          ) : (
	          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-600 capitalize">
              {miembro.rol}
            </span>
          )}
        </div>
      </div>

			{(estadoRol.mensaje || estadoQuitar.mensaje) && (
				<p className={`text-xs ${estadoRol.ok || estadoQuitar.ok ? 'text-emerald-600' : 'text-red-600'}`}>
          {estadoRol.mensaje || estadoQuitar.mensaje}
        </p>
			)}
    </div>
	)
}

// .✦ ݁˖ botón + modal principal de miembros
export function ModalMiembros({
	                              idTablero,
	                              miembros,
	                              esAdmin,
	                              idUsuarioActual
                              }: {
	idTablero: string
	miembros: MiembroInfo[]
	esAdmin: boolean
	idUsuarioActual: string
}) {
	const [abierto, setAbierto] = useState(false)
	const [estadoInvitar, accionInvitar, pendienteInvitar] = useActionState(invitarMiembro, estadoInicial)

	return (
		<>
      <Button variant="outline" size="sm" onClick={() => setAbierto(true)}>
        <svg className="w-4 h-4 text-[#4F46E5]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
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
	          <form action={accionInvitar} className="space-y-3 pb-4 border-b border-slate-100">
              <input type="hidden" name="id_tablero" value={idTablero} />
              <div className="flex flex-col sm:flex-row gap-2 items-end">
                <Input
	                name="correo"
	                type="email"
	                label="Invitar por correo"
	                placeholder="companero@univalle.edu.co"
	                required
                />
                <div className="flex flex-col gap-1.5 w-full sm:w-40">
                  <label className="text-xs font-semibold text-slate-700">Rol</label>
                  <select
	                  name="rol"
	                  defaultValue="miembro"
	                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4F46E5] focus:outline-none"
                  >
                    <option value="miembro">Miembro</option>
                    <option value="observador">Observador</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>
                <Button type="submit" isLoading={pendienteInvitar} className="w-full sm:w-auto shrink-0">
                  Invitar
                </Button>
              </div>
		          {estadoInvitar.mensaje && (
			          <p className={`text-xs font-medium ${estadoInvitar.ok ? 'text-emerald-600' : 'text-red-600'}`}>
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
              {miembros.map((m) => (
	              <FilaMiembro
		              key={m.id_usuario}
		              idTablero={idTablero}
		              miembro={m}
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