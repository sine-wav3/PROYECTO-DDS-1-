
'use client'

import { useActionState } from 'react'

import {
  crearLista,
  renombrarLista,
  reordenarLista,
  archivarLista,
  configurarWip
} from './actions'

type Resultado = {
  ok: boolean
  mensaje: string
}

type Accion = (
  estado: Resultado,
  formData: FormData
) => Promise<Resultado>

type Props = {
  accion: Accion
  idTablero: string
  idLista?: string
  campo?: string
  valor?: string | number
  tipo?: string
  placeholder?: string
  boton: string
}

function Formulario({
  accion,
  idTablero,
  idLista,
  campo,
  valor,
  tipo = 'text',
  placeholder,
  boton
}: Props) {

  const [estado, ejecutar, pendiente] = useActionState(
    accion,
    { ok: false, mensaje: '' }
  )

  return (
    <form action={ejecutar} className="space-y-2">

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      {idLista && (
        <input
          type="hidden"
          name="id_lista"
          value={idLista}
        />
      )}

      {campo && (
        <input
          type={tipo}
          name={campo}
          defaultValue={valor}
          placeholder={placeholder}
          aria-label={placeholder ?? campo}
          step={campo === 'posicion' ? 'any' : undefined}
          min={campo === 'wip_limite' ? 1 : undefined}
          required={campo !== 'wip_limite'}
          className="w-full rounded border p-2"
        />
      )}

      <button
        type="submit"
        disabled={pendiente}
        className="rounded bg-blue-600 px-3 py-2 text-white disabled:opacity-50"
      >
        {pendiente ? 'Procesando...' : boton}
      </button>

      {estado.mensaje && (
        <p
          role="status"
          className={estado.ok ? 'text-green-600' : 'text-red-600'}
        >
          {estado.mensaje}
        </p>
      )}

    </form>
  )
}

export function FormularioCrearLista({
  idTablero
}: {
  idTablero: string
}) {

  return (
    <Formulario
      accion={crearLista}
      idTablero={idTablero}
      campo="nombre"
      placeholder="Nombre de la nueva lista"
      boton="Crear lista"
    />
  )
}

export function FormulariosLista({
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

  return (
    <div className="space-y-4">

      <Formulario
        accion={renombrarLista}
        idTablero={idTablero}
        idLista={idLista}
        campo="nombre"
        valor={nombre}
        boton="Renombrar"
      />

      <Formulario
        accion={reordenarLista}
        idTablero={idTablero}
        idLista={idLista}
        campo="posicion"
        tipo="number"
        valor={posicion}
        boton="Cambiar posición"
      />

      <Formulario
        accion={configurarWip}
        idTablero={idTablero}
        idLista={idLista}
        campo="wip_limite"
        tipo="number"
        valor={wip ?? ''}
        placeholder="Vacío = sin límite"
        boton="Configurar WIP"
      />

      <Formulario
        accion={archivarLista}
        idTablero={idTablero}
        idLista={idLista}
        boton="Archivar lista"
      />

    </div>
  )
}
