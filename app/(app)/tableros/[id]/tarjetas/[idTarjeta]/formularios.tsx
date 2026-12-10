
'use client'

import { useActionState } from 'react'

import {
  asociarEtiqueta,
  desasociarEtiqueta,
  crearElemento,
  editarElemento,
  cambiarEstadoElemento,
  eliminarElemento
} from './actions'

const estadoInicial = {
  ok: false,
  mensaje: ''
}

type Etiqueta = {
  id_etiqueta: string
  nombre: string
  color: string
}

// formulario asociar

export function FormularioAsociarEtiqueta({
  idTablero,
  idTarjeta,
  etiquetas
}: {
  idTablero: string
  idTarjeta: string
  etiquetas: Etiqueta[]
}) {

  const [estado, accion, pendiente] = useActionState(
    asociarEtiqueta,
    estadoInicial
  )

  return (
    <form action={accion} className="space-y-3">

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      <input
        type="hidden"
        name="id_tarjeta"
        value={idTarjeta}
      />

      <select
        name="id_etiqueta"
        required
        className="rounded border p-2"
        defaultValue=""
      >
        <option value="" disabled>
          Seleccionar etiqueta
        </option>

        {etiquetas.map((etiqueta) => (
          <option
            key={etiqueta.id_etiqueta}
            value={etiqueta.id_etiqueta}
          >
            {etiqueta.nombre}
          </option>
        ))}
      </select>

      <button
        disabled={pendiente || etiquetas.length === 0}
        className="rounded bg-blue-600 px-4 py-2 text-white"
      >
        {pendiente ? 'Asociando...' : 'Asociar etiqueta'}
      </button>

      <p role="status" className={
        estado.ok ? 'text-green-600' : 'text-red-600'
      }>
        {estado.mensaje}
      </p>

    </form>
  )
}

// formulario desasociar

export function FormularioDesasociarEtiqueta({
  idTablero,
  idTarjeta,
  idEtiqueta
}: {
  idTablero: string
  idTarjeta: string
  idEtiqueta: string
}) {

  const [estado, accion, pendiente] = useActionState(
    desasociarEtiqueta,
    estadoInicial
  )

  return (
    <form action={accion}>

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      <input
        type="hidden"
        name="id_tarjeta"
        value={idTarjeta}
      />

      <input
        type="hidden"
        name="id_etiqueta"
        value={idEtiqueta}
      />

      <button
        disabled={pendiente}
        className="rounded bg-red-600 px-3 py-1 text-white"
      >
        {pendiente ? 'Quitando...' : 'Quitar'}
      </button>

      <p role="status" className={
        estado.ok ? 'text-green-600' : 'text-red-600'
      }>
        {estado.mensaje}
      </p>

    </form>
  )
}


// tipo elemento del checklist

type Elemento = {
  id_elemento: string
  descripcion: string
  estado: string
}

// formulario crear elemento

export function FormularioCrearElemento({
  idTablero,
  idTarjeta
}: {
  idTablero: string
  idTarjeta: string
}) {

  const [estado, accion, pendiente] = useActionState(
    crearElemento,
    estadoInicial
  )

  return (
    <form action={accion} className="space-y-2">

      <input
        type="hidden"
        name="id_tablero"
        value={idTablero}
      />

      <input
        type="hidden"
        name="id_tarjeta"
        value={idTarjeta}
      />

      <input
        type="text"
        name="descripcion"
        placeholder="Nueva tarea"
        maxLength={200}
        required
        className="rounded border p-2"
      />

      <button
        disabled={pendiente}
        className="rounded bg-blue-600 px-4 py-2 text-white"
      >
        {pendiente ? 'Agregando...' : 'Agregar tarea'}
      </button>

      <p role="status" className={
        estado.ok ? 'text-green-600' : 'text-red-600'
      }>
        {estado.mensaje}
      </p>

    </form>
  )
}

// formularios de cada elemento

export function FormulariosElemento({
  idTablero,
  idTarjeta,
  elemento
}: {
  idTablero: string
  idTarjeta: string
  elemento: Elemento
}) {

  const [estadoEditar, accionEditar, pendienteEditar] =
    useActionState(editarElemento, estadoInicial)

  const [estadoCambiar, accionCambiar, pendienteCambiar] =
    useActionState(cambiarEstadoElemento, estadoInicial)

  const [estadoEliminar, accionEliminar, pendienteEliminar] =
    useActionState(eliminarElemento, estadoInicial)

  const completado = elemento.estado === 'completado'

  return (
    <div className="space-y-3">

      {/* CAMBIAR ESTADO */}

      <form action={accionCambiar}>

        <input type="hidden" name="id_tablero" value={idTablero} />
        <input type="hidden" name="id_tarjeta" value={idTarjeta} />
        <input type="hidden" name="id_elemento" value={elemento.id_elemento} />

        <input
          type="hidden"
          name="estado"
          value={completado ? 'pendiente' : 'completado'}
        />

        <button
          disabled={pendienteCambiar}
          className="rounded bg-green-600 px-3 py-2 text-white"
        >
          {completado
            ? 'Marcar como pendiente'
            : 'Marcar como completado'}
        </button>

        <p role="status" className={
          estadoCambiar.ok ? 'text-green-600' : 'text-red-600'
        }>
          {estadoCambiar.mensaje}
        </p>

      </form>

      {/* EDITAR DESCRIPCION */}

      <form action={accionEditar} className="space-y-2">

        <input type="hidden" name="id_tablero" value={idTablero} />
        <input type="hidden" name="id_tarjeta" value={idTarjeta} />
        <input type="hidden" name="id_elemento" value={elemento.id_elemento} />

        <input
          type="text"
          name="descripcion"
          defaultValue={elemento.descripcion}
          maxLength={200}
          required
          className="rounded border p-2"
        />

        <button
          disabled={pendienteEditar}
          className="rounded bg-blue-600 px-3 py-2 text-white"
        >
          Editar
        </button>

        <p role="status" className={
          estadoEditar.ok ? 'text-green-600' : 'text-red-600'
        }>
          {estadoEditar.mensaje}
        </p>

      </form>

      {/* ELIMINAR ELEMENTO */}

      <form
        action={accionEliminar}
        onSubmit={(evento) => {
          if (!confirm('¿Eliminar esta tarea?')) {
            evento.preventDefault()
          }
        }}
      >

        <input type="hidden" name="id_tablero" value={idTablero} />
        <input type="hidden" name="id_tarjeta" value={idTarjeta} />
        <input type="hidden" name="id_elemento" value={elemento.id_elemento} />

        <button
          disabled={pendienteEliminar}
          className="rounded bg-red-600 px-3 py-2 text-white"
        >
          Eliminar
        </button>

        <p role="status" className={
          estadoEliminar.ok ? 'text-green-600' : 'text-red-600'
        }>
          {estadoEliminar.mensaje}
        </p>

      </form>

    </div>
  )
}
