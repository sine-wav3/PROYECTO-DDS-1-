'use client'

import React, { useActionState, useState } from 'react'
import { Modal } from '@/app/components/ui/modal'
import { Button } from '@/app/components/ui/button'
import { Input } from '@/app/components/ui/input'
import { useRouter } from 'next/navigation'
import {
    crearLista,
    renombrarLista,
    reordenarLista,
    archivarLista,
    configurarWip,
    crearTarjetaRapida
} from './actions'

const estadoInicial = { ok: false, mensaje: '' }

// ⋆˙⟡ botón + modal para crear una nueva lista en el tablero
export function ModalCrearLista({ idTablero }: { idTablero: string }) {
    const [abierto, setAbierto] = useState(false)
    const [estado, accion, pendiente] = useActionState(crearLista, estadoInicial)

    return (
        <>
      <button
          type="button"
          onClick={() => setAbierto(true)}
          className="w-72 shrink-0 h-12 rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 hover:bg-white hover:border-[#4F46E5] text-sm font-semibold text-slate-600 hover:text-[#4F46E5] flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        <span className="text-lg leading-none">+</span> Añadir lista
      </button>

      <Modal
          isOpen={abierto}
          onClose={() => setAbierto(false)}
          title="Nueva lista"
          subtitle="Crea una columna para organizar el flujo de trabajo."
          maxWidth="sm"
      >
        <form action={accion} className="space-y-4">
          <input type="hidden" name="id_tablero" value={idTablero} />
          <Input
              name="nombre"
              label="Nombre de la lista"
              placeholder="Ej. Pendiente, En curso, Hecho"
              required
          />
            {estado.mensaje && (
                <p className={`text-xs font-medium ${estado.ok ? 'text-emerald-600' : 'text-red-600'}`}>
              {estado.mensaje}
            </p>
            )}
            <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={pendiente}>
              Crear lista
            </Button>
          </div>
        </form>
      </Modal>
    </>
    )
}

// .✦ ݁˖ botón "..." + modal de configuración de lista (renombrar, posición, wip y archivar)
export function ModalConfigurarLista({
                                         idTablero,
                                         idLista,
                                         nombre,
                                         posicion,
                                         wip
                                     }: {
    idTablero: string
    idLista: string
    nombre: string
    posicion: number
    wip: number | null
}) {
    const [abierto, setAbierto] = useState(false)
    const [estRenombrar, accRenombrar, pendRenombrar] = useActionState(renombrarLista, estadoInicial)
    const [estWip, accWip, pendWip] = useActionState(configurarWip, estadoInicial)
    const [estPos, accPos, pendPos] = useActionState(reordenarLista, estadoInicial)
    const [estArchivar, accArchivar, pendArchivar] = useActionState(archivarLista, estadoInicial)

    return (
        <>
      <button
          type="button"
          onClick={() => setAbierto(true)}
          title="Configurar lista"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M6 10a2 2 0 11-4 0 2 2 0 014 0zM12 10a2 2 0 11-4 0 2 2 0 014 0zM16 12a2 2 0 100-4 2 2 0 000 4z" />
        </svg>
      </button>

      <Modal
          isOpen={abierto}
          onClose={() => setAbierto(false)}
          title={`Configurar lista: ${nombre}`}
          subtitle="Edita el nombre, el límite WIP o archiva esta columna."
      >
        <div className="space-y-5">
          {/* renombrar lista */}
            <form action={accRenombrar} className="space-y-2">
            <input type="hidden" name="id_tablero" value={idTablero} />
            <input type="hidden" name="id_lista" value={idLista} />
            <div className="flex items-end gap-2">
              <Input name="nombre" label="Nombre de la lista" defaultValue={nombre} required />
              <Button type="submit" size="md" isLoading={pendRenombrar} className="shrink-0">
                Guardar
              </Button>
            </div>
                {estRenombrar.mensaje && (
                    <p className={`text-xs ${estRenombrar.ok ? 'text-emerald-600' : 'text-red-600'}`}>
                {estRenombrar.mensaje}
              </p>
                )}
          </form>

            {/* configurar límite wip */}
            <form action={accWip} className="space-y-2 pt-3 border-t border-slate-100">
            <input type="hidden" name="id_tablero" value={idTablero} />
            <input type="hidden" name="id_lista" value={idLista} />
            <div className="flex items-end gap-2">
              <Input
                  name="wip_limite"
                  type="number"
                  min={1}
                  label="Límite de trabajo en curso (WIP)"
                  defaultValue={wip ?? ''}
                  placeholder="Vacío = sin límite"
              />
              <Button type="submit" variant="secondary" isLoading={pendWip} className="shrink-0">
                Definir WIP
              </Button>
            </div>
                {estWip.mensaje && (
                    <p className={`text-xs ${estWip.ok ? 'text-emerald-600' : 'text-red-600'}`}>
                {estWip.mensaje}
              </p>
                )}
          </form>

            {/* reordenar posición */}
            <form action={accPos} className="space-y-2 pt-3 border-t border-slate-100">
            <input type="hidden" name="id_tablero" value={idTablero} />
            <input type="hidden" name="id_lista" value={idLista} />
            <div className="flex items-end gap-2">
              <Input
                  name="posicion"
                  type="number"
                  step="any"
                  label="Posición de orden"
                  defaultValue={posicion}
                  required
              />
              <Button type="submit" variant="outline" isLoading={pendPos} className="shrink-0">
                Mover
              </Button>
            </div>
                {estPos.mensaje && (
                    <p className={`text-xs ${estPos.ok ? 'text-emerald-600' : 'text-red-600'}`}>
                {estPos.mensaje}
              </p>
                )}
          </form>

            {/* archivar lista */}
            <form
                action={accArchivar}
                onSubmit={(e) => {
                    if (!window.confirm('¿Estás segura de que deseas archivar esta lista?')) {
                        e.preventDefault()
                    }
                }}
                className="pt-4 border-t border-slate-100 flex items-center justify-between"
            >
            <input type="hidden" name="id_tablero" value={idTablero} />
            <input type="hidden" name="id_lista" value={idLista} />
            <span className="text-xs text-slate-500">Ocultar esta lista del tablero activo</span>
            <Button type="submit" variant="danger" size="sm" isLoading={pendArchivar}>
              Archivar lista
            </Button>
          </form>
            {estArchivar.mensaje && (
                <p className="text-xs text-red-600">{estArchivar.mensaje}</p>
            )}
        </div>
      </Modal>
    </>
    )
}

// ✮⋆˙ botón "+ añadir tarjeta" + modal de creación rápida dentro de la lista
export function ModalCrearTarjeta({
                                      idTablero,
                                      idLista,
                                      nombreLista,
                                      bloqueadoPorWip
                                  }: {
    idTablero: string
    idLista: string
    nombreLista: string
    bloqueadoPorWip: boolean
}) {
    const [abierto, setAbierto] = useState(false)
    const router = useRouter()

    const accionConRefresh = async (
      prevState: typeof estadoInicial,
      formData: FormData
    ) => {
      const resultado = await crearTarjetaRapida(prevState, formData)

      if (resultado.ok) {
        router.refresh()
      }

      return resultado
    }

    const [estado, accion, pendiente] = useActionState(
      accionConRefresh,
      estadoInicial
    )

    return (
        <>
      <button
          type="button"
          disabled={bloqueadoPorWip}
          onClick={() => setAbierto(true)}
          className="w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer bg-white border border-slate-200/80 text-slate-700 hover:border-[#4F46E5] hover:text-[#4F46E5] shadow-2xs disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-slate-200 disabled:hover:text-slate-500"
      >
        <span>+</span> {bloqueadoPorWip ? 'Límite WIP alcanzado' : 'Añadir tarjeta'}
      </button>

      <Modal
          isOpen={abierto}
          onClose={() => setAbierto(false)}
          title="Nueva tarjeta"
          subtitle={`Se añadirá a la lista "${nombreLista}"`}
          maxWidth="md"
      >
        <form action={accion} className="space-y-4">
          <input type="hidden" name="id_tablero" value={idTablero} />
          <input type="hidden" name="id_lista" value={idLista} />

          <Input
              name="titulo"
              label="Título de la tarjeta"
              placeholder="Ej. Implementar autenticación con Supabase"
              required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">Descripción (opcional)</label>
            <textarea
                name="descripcion"
                rows={3}
                placeholder="Agrega detalles o criterios de aceptación..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#4F46E5] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

            {estado.mensaje && (
                <p className={`text-xs font-medium ${estado.ok ? 'text-emerald-600' : 'text-red-600'}`}>
              {estado.mensaje}
            </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAbierto(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={pendiente}>
              Confirmar
            </Button>
          </div>
        </form>
      </Modal>
    </>
    )
}