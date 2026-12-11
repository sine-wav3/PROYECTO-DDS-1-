
"use client"

import FiltrosTablero from './filtros'

import {
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"
import Link from "next/link"

import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  useDroppable,
} from "@dnd-kit/core"

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable"

import { CSS } from "@dnd-kit/utilities"
import { toast } from "sonner"

import { moverTarjeta } from "./actions"
import {
  ModalCrearLista,
  ModalConfigurarLista,
  ModalCrearTarjeta,
} from "./formularios"

type Lista = {
  id_lista: string
  nombre: string
  posicion: number
  wip_limite: number | null
}

type Etiqueta = {
  id_etiqueta: string
  nombre: string
  color: string
}

type Responsable = {
  id_usuario: string
  nombre: string
}

type Tarjeta = {
  id_tarjeta: string
  id_lista: string
  titulo: string
  descripcion: string | null
  fecha_vencimiento: string | null
  posicion: number
  estado_completado: boolean
  etiquetas: Etiqueta[]
  responsables: Responsable[]
}

type Props = {
  idTablero: string
  listas: Lista[]
  tarjetasIniciales: Tarjeta[]
  puedeEditar: boolean
  esAdmin: boolean
  hoy: string
  miembros: {
    id_usuario: string
    nombre: string
  }[]
  etiquetas: Etiqueta[]
}

const suscripcionVacia = () => () => {}
const obtenerSnapshotCliente = () => true
const obtenerSnapshotServidor = () => false

function obtenerIniciales(nombre: string) {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(palabra => palabra.charAt(0))
    .join('')
    .toUpperCase()
}

function obtenerColorTexto(color: string) {
  const hexadecimal = color.replace('#', '')

  const rojo = parseInt(hexadecimal.substring(0, 2), 16)
  const verde = parseInt(hexadecimal.substring(2, 4), 16)
  const azul = parseInt(hexadecimal.substring(4, 6), 16)

  const luminosidad =
    (rojo * 299 + verde * 587 + azul * 114) / 1000

  return luminosidad > 150 ? '#1E293B' : '#FFFFFF'
}

function obtenerColorAvatar(idUsuario: string) {
  const colores = [
    'bg-indigo-100 text-indigo-700',
    'bg-emerald-100 text-emerald-700',
    'bg-amber-100 text-amber-700',
    'bg-rose-100 text-rose-700',
    'bg-sky-100 text-sky-700',
    'bg-violet-100 text-violet-700'
  ]

  let suma = 0

  for (let i = 0; i < idUsuario.length; i++) {
    suma += idUsuario.charCodeAt(i)
  }

  return colores[suma % colores.length]
}

function TarjetaArrastrable({
  tarjeta,
  idTablero,
  hoy,
  puedeEditar,
}: {
  tarjeta: Tarjeta
  idTablero: string
  hoy: string
  puedeEditar: boolean
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: tarjeta.id_tarjeta,
    disabled: !puedeEditar,
    data: {
      tipo: "tarjeta",
      idLista: tarjeta.id_lista,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const estaVencida =
    Boolean(tarjeta.fecha_vencimiento) &&
    !tarjeta.estado_completado &&
    tarjeta.fecha_vencimiento! < hoy

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-xl bg-white border shadow-2xs transition-all ${
        isDragging
          ? "opacity-40 border-indigo-400"
          : estaVencida
            ? "border-red-300 bg-red-50/30"
            : "border-slate-200/90 hover:border-indigo-300 hover:shadow-md"
      }`}
    >
      <div className="flex items-start gap-2 p-3.5">
        {puedeEditar && (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Arrastrar tarjeta ${tarjeta.titulo}`}
            className="mt-0.5 cursor-grab touch-none text-slate-400 hover:text-indigo-600 active:cursor-grabbing"
          >
            ⠿
          </button>
        )}

        <Link
          href={`/tableros/${idTablero}/tarjetas/${tarjeta.id_tarjeta}`}
          className="min-w-0 flex-1"
        >
          {/* Etiquetas de la tarjeta */}
          {tarjeta.etiquetas.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tarjeta.etiquetas.map(etiqueta => (
                <span
                  key={etiqueta.id_etiqueta}
                  title={etiqueta.nombre}
                  className="inline-flex items-center rounded-md
                            px-2 py-0.5 text-[10px] font-semibold
                            uppercase tracking-wide"
                  style={{
                    backgroundColor: etiqueta.color,
                    color: obtenerColorTexto(etiqueta.color)
                  }}
                >
                  {etiqueta.nombre}
                </span>
              ))}
            </div>
          )}

          <p className="text-sm font-semibold text-slate-900 leading-snug">
            {tarjeta.titulo}
          </p>

          {tarjeta.descripcion && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {tarjeta.descripcion}
            </p>
          )}

          {tarjeta.fecha_vencimiento && (
            <div className="mt-2.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                  estaVencida
                    ? "bg-red-100 text-red-700"
                    : tarjeta.estado_completado
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                📅 {tarjeta.fecha_vencimiento}
                {estaVencida && " · Vencida"}
              </span>
            </div>
          )}

          {/* Responsables de la tarjeta */}
          {tarjeta.responsables.length > 0 && (
            <div className="flex items-center justify-end mt-3">

              <div className="flex -space-x-2">

                {tarjeta.responsables.slice(0, 4).map(responsable => (
                  <span
                    key={responsable.id_usuario}
                    title={responsable.nombre}
                    aria-label={responsable.nombre}
                    className={`
                      flex h-7 w-7 items-center justify-center
                      rounded-full border-2 border-white
                      text-[10px] font-bold
                      ${obtenerColorAvatar(responsable.id_usuario)}
                    `}
                  >
                    {obtenerIniciales(responsable.nombre)}
                  </span>
                ))}

                {tarjeta.responsables.length > 4 && (
                  <span
                    title={tarjeta.responsables
                      .slice(4)
                      .map(responsable => responsable.nombre)
                      .join(', ')}
                    className="flex h-7 w-7 items-center justify-center
                              rounded-full border-2 border-white
                              bg-slate-200 text-slate-600
                              text-[10px] font-bold"
                  >
                    +{tarjeta.responsables.length - 4}
                  </span>
                )}

              </div>

            </div>
          )}
        </Link>
      </div>
    </div>
  )
}

function ColumnaDroppable({
  id,
  children,
}: {
  id: string
  children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: {
      tipo: "lista",
      idLista: id,
    },
  })

  return (
    <div
      ref={setNodeRef}
      className={`min-h-12 space-y-2.5 rounded-lg transition-colors ${
        isOver ? "bg-indigo-50/70" : ""
      }`}
    >
      {children}
    </div>
  )
}

export default function TableroKanban({
  idTablero,
  listas,
  tarjetasIniciales,
  puedeEditar,
  esAdmin,
  hoy,
  miembros,
  etiquetas,
}: Props) {
  const montado = useSyncExternalStore(
    suscripcionVacia,
    obtenerSnapshotCliente,
    obtenerSnapshotServidor
  )

  const [tarjetas, setTarjetas] = useState(tarjetasIniciales)
  const [arrastrando, setArrastrando] = useState<string | null>(null)

  const [idsFiltrados, setIdsFiltrados] =
    useState<string[] | null>(null)

  const [filtroActivo, setFiltroActivo] =
    useState(false)

  const [moviendo, setMoviendo] =
    useState(false)

  const tarjetasVisibles = idsFiltrados === null
    ? tarjetas
    : tarjetas.filter(tarjeta =>
        idsFiltrados.includes(tarjeta.id_tarjeta)
      )

  const copiaInicialRef = useRef<Tarjeta[] | null>(null)

  const sensores = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  function obtenerListaTarjeta(id: string) {
    return tarjetas.find((t) => t.id_tarjeta === id)?.id_lista
  }

  function obtenerListaDestino(id: string) {
    const lista = listas.find((l) => l.id_lista === id)

    if (lista) return lista.id_lista

    return obtenerListaTarjeta(id)
  }

  function manejarDragStart(event: DragStartEvent) {
    copiaInicialRef.current = tarjetas
    setArrastrando(String(event.active.id))
  }

  function manejarDragOver() {
    // El movimiento visual definitivo se calcula al soltar.
    // Así evitamos cambios repetidos de columna durante el arrastre.
  }

  async function manejarDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setArrastrando(null)

    const copiaAnterior = copiaInicialRef.current ?? tarjetas
    copiaInicialRef.current = null

    if (!over || !puedeEditar || filtroActivo || moviendo) return

    const idTarjeta = String(active.id)
    const idSobre = String(over.id)

    const tarjetaOriginal = copiaAnterior.find(
      (t) => t.id_tarjeta === idTarjeta
    )

    if (!tarjetaOriginal) return

    const idListaDestino = obtenerListaDestino(idSobre)

    if (!idListaDestino) return

    const listaDestino = listas.find(
      (l) => l.id_lista === idListaDestino
    )

    if (!listaDestino) return

    const tarjetasOrigenDestino = copiaAnterior
      .filter(
        (t) =>
          t.id_lista === idListaDestino &&
          t.id_tarjeta !== idTarjeta
      )
      .sort((a, b) => a.posicion - b.posicion)

    const cantidadDestino = tarjetasOrigenDestino.length

    const cambiaDeLista =
      tarjetaOriginal.id_lista !== idListaDestino

    if (
      cambiaDeLista &&
      listaDestino.wip_limite !== null &&
      cantidadDestino >= listaDestino.wip_limite
    ) {
      toast.error(
        "No se puede mover la tarjeta: se alcanzó el límite WIP."
      )
      return
    }

    const tarjetasDestino = [...tarjetasOrigenDestino]

    // Si se suelta sobre otra tarjeta, se inserta en su posición.
    // Si se suelta sobre la columna, se agrega al final.
    const indiceSobre = tarjetasDestino.findIndex(
      (t) => t.id_tarjeta === idSobre
    )

    const indiceDestino =
      indiceSobre >= 0
        ? indiceSobre
        : tarjetasDestino.length

    const tarjetaMovida: Tarjeta = {
      ...tarjetaOriginal,
      id_lista: idListaDestino,
    }

    tarjetasDestino.splice(indiceDestino, 0, tarjetaMovida)

    // Se recalculan las posiciones de las tarjetas de destino.
    const ordenadas = tarjetasDestino.map((t, index) => ({
      ...t,
      posicion: (index + 1) * 1000,
    }))

    const estadoOptimista = [
      ...copiaAnterior.filter(
        (t) =>
          t.id_lista !== idListaDestino &&
          t.id_tarjeta !== idTarjeta
      ),
      ...ordenadas,
    ]

    const tarjetaFinal = ordenadas.find(
      (t) => t.id_tarjeta === idTarjeta
    )

    if (!tarjetaFinal) return

    const cambioReal =
      tarjetaOriginal.id_lista !== idListaDestino ||
      tarjetaOriginal.posicion !== tarjetaFinal.posicion

    if (!cambioReal) return

    setTarjetas(estadoOptimista)
    setMoviendo(true)

    try {
      const resultado = await moverTarjeta({
        idTablero,
        idTarjeta,
        idListaDestino,
        nuevaPosicion: tarjetaFinal.posicion,
      })

      if (!resultado.ok) {
        setTarjetas(copiaAnterior)
        toast.error(resultado.mensaje)
        return
      }

      toast.success("Tarjeta movida correctamente.")
    } catch {
      setTarjetas(copiaAnterior)
      toast.error("No se pudo mover la tarjeta.")
    } finally {
      setMoviendo(false)
    }
  }

  function manejarDragCancel() {
    setArrastrando(null)

    if (copiaInicialRef.current) {
      setTarjetas(copiaInicialRef.current)
      copiaInicialRef.current = null
    }
  }

  if (!montado) {
    return (
      <div className="flex items-start gap-4 overflow-x-auto pb-6 min-h-[65vh]">
        {listas.map((lista) => (
          <section
            key={lista.id_lista}
            className="w-76 shrink-0 rounded-2xl bg-slate-100/90 border border-slate-200/80 p-3.5"
          >
            <h2 className="text-sm font-bold text-slate-800">
              {lista.nombre}
            </h2>
          </section>
        ))}
      </div>
    )
  }

  return (
  <div className="space-y-4">

    <FiltrosTablero
      idTablero={idTablero}
      miembros={miembros}
      etiquetas={etiquetas}
      onResultados={setIdsFiltrados}
      onFiltroActivo={setFiltroActivo}
      versionTarjetas={JSON.stringify(tarjetas)}
      deshabilitado={arrastrando !== null || moviendo}
    />

    <DndContext
      sensors={sensores}
      collisionDetection={closestCorners}
      onDragStart={manejarDragStart}
      onDragOver={manejarDragOver}
      onDragEnd={manejarDragEnd}
      onDragCancel={manejarDragCancel}
    >
      <div className="flex items-start gap-4 overflow-x-auto pb-6 min-h-[65vh]">
        {listas.map((lista) => {
          const tarjetasLista = tarjetasVisibles
            .filter((t) => t.id_lista === lista.id_lista)
            .sort((a, b) => a.posicion - b.posicion)

          // El WIP siempre utiliza todas las tarjetas
          const totalTarjetas = tarjetas.filter(
            t => t.id_lista === lista.id_lista
          ).length
          const tieneWip = lista.wip_limite !== null

          const wipLleno =
            tieneWip && totalTarjetas >= lista.wip_limite!

          const porcentajeWip = tieneWip
            ? Math.min(
                (totalTarjetas / lista.wip_limite!) * 100,
                100
              )
            : 0

          const wipAdvertencia =
            tieneWip && porcentajeWip >= 80 && !wipLleno

          return (
            <section
              key={lista.id_lista}
              className="w-76 shrink-0 rounded-2xl bg-slate-100/90 border border-slate-200/80 p-3.5 flex flex-col gap-3"
            >
              {/* Encabezado de la columna */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-sm font-bold text-slate-800 truncate">
                    {lista.nombre}
                  </h2>

                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                      wipLleno
                        ? "bg-red-100 text-red-700 border border-red-200"
                        : "bg-white text-slate-600 border border-slate-200"
                    }`}
                    title={
                      tieneWip
                        ? `Límite WIP: ${lista.wip_limite}`
                        : "Total de tarjetas"
                    }
                  >
                    {tieneWip
                      ? `${totalTarjetas}/${lista.wip_limite}`
                      : totalTarjetas}
                  </span>
                </div>

                {esAdmin && (
                  <ModalConfigurarLista
                    idTablero={idTablero}
                    idLista={lista.id_lista}
                    nombre={lista.nombre}
                    posicion={Number(lista.posicion)}
                    wip={lista.wip_limite}
                  />
                )}
              </div>

              {/* Barra de progreso WIP */}
              {tieneWip && (
                <div className="px-1 space-y-1.5">
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200"
                    role="progressbar"
                    aria-label={`Capacidad WIP de ${lista.nombre}`}
                    aria-valuenow={totalTarjetas}
                    aria-valuemin={0}
                    aria-valuemax={lista.wip_limite!}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        wipLleno
                          ? "bg-red-500"
                          : wipAdvertencia
                            ? "bg-amber-500"
                            : "bg-indigo-500"
                      }`}
                      style={{
                        width: `${porcentajeWip}%`,
                      }}
                    />
                  </div>

                  <p
                    className={`text-[11px] font-medium ${
                      wipLleno
                        ? "text-red-600"
                        : wipAdvertencia
                          ? "text-amber-600"
                          : "text-slate-500"
                    }`}
                  >
                    {wipLleno
                      ? "Límite alcanzado"
                      : `${lista.wip_limite! - totalTarjetas} ${
                          lista.wip_limite! - totalTarjetas === 1
                            ? "espacio disponible"
                            : "espacios disponibles"
                        }`}
                  </p>
                </div>
              )}

              {/* Tarjetas de la columna */}
              <SortableContext
                items={tarjetasLista.map((t) => t.id_tarjeta)}
                strategy={verticalListSortingStrategy}
              >
                <ColumnaDroppable id={lista.id_lista}>

                  {filtroActivo && tarjetasLista.length === 0 && (
                    <p className="rounded-lg border border-dashed
                                  border-slate-300 p-4 text-center
                                  text-xs text-slate-400">
                      Sin tarjetas coincidentes
                    </p>
                  )}

                  {tarjetasLista.map((tarjeta) => (
                    <TarjetaArrastrable
                      key={tarjeta.id_tarjeta}
                      tarjeta={tarjeta}
                      idTablero={idTablero}
                      hoy={hoy}
                      puedeEditar={puedeEditar && !filtroActivo && !moviendo}
                    />
                  ))}
                </ColumnaDroppable>
              </SortableContext>

              {/* Crear tarjeta */}
              {puedeEditar && (
                <ModalCrearTarjeta
                  idTablero={idTablero}
                  idLista={lista.id_lista}
                  nombreLista={lista.nombre}
                  bloqueadoPorWip={wipLleno}
                />
              )}

              {arrastrando && (
                <span className="sr-only">
                  Moviendo tarjeta
                </span>
              )}
            </section>
          )
        })}

        {esAdmin && <ModalCrearLista idTablero={idTablero} />}
      </div>
    </DndContext>
  </div>
  )
}
