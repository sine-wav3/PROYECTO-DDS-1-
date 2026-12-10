'use server'

import { esFechaValida, hoyColombia } from '@/utils/fechas'
import { esUuid, PUEDE_LEER, verificarRol } from '@/utils/permisos'

// Todos los filtros son opcionales y se combinan entre sí (AND)
export async function buscarTarjetas(
  idTablero: string,
  filtros: {
    texto?: string
    idResponsable?: string
    idEtiqueta?: string
    desde?: string // AAAA-MM-DD
    hasta?: string // AAAA-MM-DD
    soloVencidas?: boolean
  } = {}
) {
  const { supabase } = await verificarRol(idTablero, PUEDE_LEER, false)

  // ---- Validaciones ----
  if (filtros.idResponsable && !esUuid(filtros.idResponsable)) {
    throw new Error('Responsable inválido.')
  }
  if (filtros.idEtiqueta && !esUuid(filtros.idEtiqueta)) {
    throw new Error('Etiqueta inválida.')
  }
  if (filtros.desde && !esFechaValida(filtros.desde)) {
    throw new Error('Fecha "desde" inválida.')
  }
  if (filtros.hasta && !esFechaValida(filtros.hasta)) {
    throw new Error('Fecha "hasta" inválida.')
  }

  // ---- Responsable y etiqueta: obtenemos los ids de tarjeta que cumplen ----
  let ids: string[] | null = null

  if (filtros.idResponsable) {
    const { data, error } = await supabase
      .from('responsable')
      .select('id_tarjeta')
      .eq('id_usuario', filtros.idResponsable)
    if (error) throw error
    ids = (data ?? []).map((r: { id_tarjeta: string }) => r.id_tarjeta)
  }

  if (filtros.idEtiqueta) {
    const { data, error } = await supabase
      .from('tarjeta_etiqueta')
      .select('id_tarjeta')
      .eq('id_etiqueta', filtros.idEtiqueta)
    if (error) throw error
    const conEtiqueta = (data ?? []).map((r: { id_tarjeta: string }) => r.id_tarjeta)
    ids = ids === null ? conEtiqueta : ids.filter((id) => conEtiqueta.includes(id))
  }

  if (ids !== null && ids.length === 0) return []

  // ---- Consulta principal ----
  let consulta = supabase
    .from('tarjeta')
    .select(
      `
      id_tarjeta, id_lista, titulo, descripcion, fecha_vencimiento,
      posicion, estado_completado,
      lista!inner ( id_tablero, nombre, estado ),
      responsable ( id_usuario, usuario ( nombre ) ),
      tarjeta_etiqueta ( etiqueta ( id_etiqueta, nombre, color ) )
    `
    )
    .eq('lista.id_tablero', idTablero)
    .eq('lista.estado', 'activo')
    .eq('estado_archivo', false)

  if (ids !== null) consulta = consulta.in('id_tarjeta', ids)

  // Texto: se quitan los caracteres que rompen la sintaxis del filtro .or()
  const texto = (filtros.texto ?? '').replace(/[%,()*\\]/g, ' ').trim()
  if (texto) {
    consulta = consulta.or(`titulo.ilike.%${texto}%,descripcion.ilike.%${texto}%`)
  }

  if (filtros.desde) consulta = consulta.gte('fecha_vencimiento', filtros.desde)
  if (filtros.hasta) consulta = consulta.lte('fecha_vencimiento', filtros.hasta)

  if (filtros.soloVencidas) {
    consulta = consulta
      .lt('fecha_vencimiento', hoyColombia())
      .eq('estado_completado', false)
  }

  const { data, error } = await consulta.order('fecha_vencimiento', {
    ascending: true,
    nullsFirst: false,
  })

  if (error) throw error
  return data ?? []
}