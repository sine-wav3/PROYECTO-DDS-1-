
'use client'

import { useEffect, useState } from 'react'
import { buscarTarjetas } from '../_acciones/busqueda'

type Miembro = {
  id_usuario: string
  nombre: string
}

type Etiqueta = {
  id_etiqueta: string
  nombre: string
  color: string
}

type Props = {
  idTablero: string
  miembros: Miembro[]
  etiquetas: Etiqueta[]
  onResultados: (ids: string[] | null) => void
  onFiltroActivo: (activo: boolean) => void
  versionTarjetas: string
  deshabilitado: boolean
}

export default function FiltrosTablero({
  idTablero,
  miembros,
  etiquetas,
  onResultados,
  onFiltroActivo,
  versionTarjetas,
  deshabilitado
}: Props) {

  const [texto, setTexto] = useState('')
  const [idResponsable, setIdResponsable] = useState('')
  const [idEtiqueta, setIdEtiqueta] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [soloVencidas, setSoloVencidas] = useState(false)

  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [total, setTotal] = useState<number | null>(null)

  const hayFiltros = Boolean(
    texto.trim() ||
    idResponsable ||
    idEtiqueta ||
    desde ||
    hasta ||
    soloVencidas
  )

  useEffect(() => {

    let cancelado = false

    onFiltroActivo(hayFiltros)
    setError('')

    if (!hayFiltros) {
      onResultados(null)
      setCargando(false)
      setTotal(null)
      return
    }

    if (desde && hasta && desde > hasta) {
      setError('La fecha inicial no puede superar la fecha final.')
      setCargando(false)
      setTotal(null)
      onResultados(null)
      return
    }

    setCargando(true)

    // Debounce: esperar antes de consultar el servidor.
    const temporizador = setTimeout(async () => {

      try {

        const resultados = await buscarTarjetas(idTablero, {
          texto: texto.trim() || undefined,
          idResponsable: idResponsable || undefined,
          idEtiqueta: idEtiqueta || undefined,
          desde: desde || undefined,
          hasta: hasta || undefined,
          soloVencidas
        })

        // Ignorar respuestas de búsquedas anteriores.
        if (cancelado) return

        const ids = resultados.map(
          tarjeta => tarjeta.id_tarjeta
        )

        onResultados(ids)
        setTotal(ids.length)

      } catch {

        if (cancelado) return

        setError('No se pudieron consultar las tarjetas.')
        onResultados(null)
        setTotal(null)

      } finally {

        if (!cancelado) {
          setCargando(false)
        }

      }

    }, 350)

    return () => {
      cancelado = true
      clearTimeout(temporizador)
    }

  }, [
    texto,
    idResponsable,
    idEtiqueta,
    desde,
    hasta,
    soloVencidas,
    hayFiltros,
    idTablero,
    onResultados,
    onFiltroActivo,
    versionTarjetas
  ])

  function limpiarFiltros() {
    setTexto('')
    setIdResponsable('')
    setIdEtiqueta('')
    setDesde('')
    setHasta('')
    setSoloVencidas(false)
    setError('')
    setTotal(null)
    setCargando(false)

    onResultados(null)
    onFiltroActivo(false)
  }

  const estiloCampo =
    'rounded-lg border border-slate-200 bg-white ' +
    'px-3 py-2 text-xs text-slate-700 outline-none ' +
    'focus:border-indigo-500 transition-colors'

  return (
    <section className="space-y-3 rounded-xl border
                        border-slate-200 bg-white p-4">

      <fieldset
        disabled={deshabilitado}
        className="flex flex-wrap items-center gap-2
                   disabled:opacity-50"
      >

        {/* Buscador */}
        <div className="relative flex-1 min-w-48">

          <svg
            className="absolute left-3 top-2.5
                       h-4 w-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="search"
            value={texto}
            onChange={e => setTexto(e.target.value)}
            placeholder="Buscar tarjetas..."
            aria-label="Buscar tarjetas"
            className={`${estiloCampo} w-full pl-9`}
          />

        </div>

        {/* Filtro por responsable */}
        <select
          value={idResponsable}
          onChange={e => setIdResponsable(e.target.value)}
          aria-label="Filtrar por responsable"
          className={estiloCampo}
        >
          <option value="">Responsable: Todos</option>

          {miembros.map(miembro => (
            <option
              key={miembro.id_usuario}
              value={miembro.id_usuario}
            >
              {miembro.nombre}
            </option>
          ))}
        </select>

        {/* Filtro por etiqueta */}
        <select
          value={idEtiqueta}
          onChange={e => setIdEtiqueta(e.target.value)}
          aria-label="Filtrar por etiqueta"
          className={estiloCampo}
        >
          <option value="">Etiqueta: Todas</option>

          {etiquetas.map(etiqueta => (
            <option
              key={etiqueta.id_etiqueta}
              value={etiqueta.id_etiqueta}
            >
              {etiqueta.nombre}
            </option>
          ))}
        </select>

        {/* Filtro desplegable de fechas */}
        <details className="relative">

          <summary className={`${estiloCampo} cursor-pointer`}>
            Vencimiento
            {(desde || hasta || soloVencidas) && ' •'}
          </summary>

          <div className="absolute right-0 top-full z-30
                          mt-2 w-64 space-y-3 rounded-xl
                          border border-slate-200
                          bg-white p-4 shadow-lg">

            <label className="block space-y-1">
              <span className="text-xs text-slate-500">
                Desde
              </span>

              <input
                type="date"
                value={desde}
                onChange={e => setDesde(e.target.value)}
                className={`${estiloCampo} w-full`}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-slate-500">
                Hasta
              </span>

              <input
                type="date"
                value={hasta}
                onChange={e => setHasta(e.target.value)}
                className={`${estiloCampo} w-full`}
              />
            </label>

            <label className="flex items-center gap-2
                              text-xs text-slate-600">

              <input
                type="checkbox"
                checked={soloVencidas}
                onChange={e => setSoloVencidas(e.target.checked)}
                className="accent-indigo-600"
              />

              Solo tarjetas vencidas

            </label>

          </div>

        </details>

        {/* Limpiar filtros */}
        <button
          type="button"
          onClick={limpiarFiltros}
          disabled={!hayFiltros}
          className="rounded-lg px-3 py-2 text-xs
                     font-semibold text-indigo-600
                     hover:bg-indigo-50
                     disabled:opacity-40"
        >
          Limpiar filtros
        </button>

      </fieldset>

      {/* Estado de la búsqueda */}
      <div aria-live="polite">

        {cargando && (
          <p className="text-xs text-indigo-600">
            Buscando tarjetas...
          </p>
        )}

        {!cargando && error && (
          <p role="alert" className="text-xs text-red-600">
            {error}
          </p>
        )}

        {!cargando && !error && total !== null && (
          <p className="text-xs text-slate-500">
            {total === 0
              ? 'No se encontraron tarjetas.'
              : `${total} ${total === 1
                  ? 'tarjeta encontrada'
                  : 'tarjetas encontradas'}`}
          </p>
        )}

        {hayFiltros && (
          <p className="mt-1 text-[11px] text-slate-400">
            Limpia los filtros para volver a mover tarjetas.
          </p>
        )}

      </div>

    </section>
  )
}
