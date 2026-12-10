'use server'

import {
  esUuid,
  mensajeDe,
  revalidarTablero,
  verificarTarjeta,
  type Resultado,
} from '@/utils/permisos'

export async function moverTarjeta(
  idTablero: string,
  idTarjeta: string,
  idListaDestino: string,
  posicion: number
): Promise<Resultado> {
  if (!esUuid(idListaDestino) || !Number.isFinite(posicion) || posicion < 0) {
    return { ok: false, mensaje: 'Datos no válidos.' }
  }

  try {
    const { supabase } = await verificarTarjeta(idTablero, idTarjeta)

    // La lista destino debe ser de este tablero y estar activa
    const { data: lista } = await supabase
      .from('lista')
      .select('id_lista')
      .eq('id_lista', idListaDestino)
      .eq('id_tablero', idTablero)
      .eq('estado', 'activo')
      .maybeSingle()
    if (!lista) {
      return { ok: false, mensaje: 'La lista destino no existe en este tablero.' }
    }

    // Si la lista destino ya llegó a su WIP, el trigger devuelve el error
    const { data, error } = await supabase
      .from('tarjeta')
      .update({ id_lista: idListaDestino, posicion })
      .eq('id_tarjeta', idTarjeta)
      .select('id_tarjeta')
      .single()
    if (error || !data) throw error ?? new Error('Tarjeta no encontrada.')

    revalidarTablero(idTablero)
    return { ok: true, mensaje: 'Tarjeta movida.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo mover la tarjeta.') }
  }
}