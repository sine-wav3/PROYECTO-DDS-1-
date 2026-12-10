'use server'

import { esFechaValida } from '@/utils/fechas'
import {
  esUuid,
  leerTexto,
  mensajeDe,
  revalidarTablero,
  verificarTarjeta,
  type Resultado,
} from '@/utils/permisos'

// Campos del formulario: id_tablero, id_tarjeta, id_usuario
export async function asignarResponsable(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idTarjeta = leerTexto(formData, 'id_tarjeta')
  const idUsuario = leerTexto(formData, 'id_usuario')

  if (!idTablero || !idTarjeta || !esUuid(idUsuario)) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  try {
    const { supabase } = await verificarTarjeta(idTablero, idTarjeta)

    // El trigger trg_responsable_es_miembro rechaza a quien no sea miembro del tablero
    const { error } = await supabase
      .from('responsable')
      .insert({ id_usuario: idUsuario, id_tarjeta: idTarjeta })

    if (error) {
      if (error.code === '23505') {
        return { ok: false, mensaje: 'Ese usuario ya es responsable de la tarjeta.' }
      }
      throw error
    }

    revalidarTablero(idTablero, idTarjeta)
    return { ok: true, mensaje: 'Responsable asignado correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo asignar el responsable.') }
  }
}

// Campos del formulario: id_tablero, id_tarjeta, id_usuario
export async function quitarResponsable(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idTarjeta = leerTexto(formData, 'id_tarjeta')
  const idUsuario = leerTexto(formData, 'id_usuario')

  if (!idTablero || !idTarjeta || !esUuid(idUsuario)) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  try {
    const { supabase } = await verificarTarjeta(idTablero, idTarjeta)

    const { data, error } = await supabase
      .from('responsable')
      .delete()
      .eq('id_tarjeta', idTarjeta)
      .eq('id_usuario', idUsuario)
      .select('id_usuario')
      .single()
    if (error || !data) throw error ?? new Error('Responsable no encontrado.')

    revalidarTablero(idTablero, idTarjeta)
    return { ok: true, mensaje: 'Responsable quitado correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo quitar el responsable.') }
  }
}

// Campos del formulario: id_tablero, id_tarjeta, fecha (AAAA-MM-DD; vacío = quitar fecha)
export async function definirVencimiento(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idTarjeta = leerTexto(formData, 'id_tarjeta')
  const fecha = leerTexto(formData, 'fecha')

  if (!idTablero || !idTarjeta) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }
  if (fecha !== '' && !esFechaValida(fecha)) {
    return { ok: false, mensaje: 'Fecha inválida. Usa el formato AAAA-MM-DD.' }
  }

  try {
    const { supabase } = await verificarTarjeta(idTablero, idTarjeta)

    const { data, error } = await supabase
      .from('tarjeta')
      .update({ fecha_vencimiento: fecha === '' ? null : fecha })
      .eq('id_tarjeta', idTarjeta)
      .select('id_tarjeta')
      .single()
    if (error || !data) throw error ?? new Error('Tarjeta no encontrada.')

    revalidarTablero(idTablero, idTarjeta)
    return {
      ok: true,
      mensaje: fecha === '' ? 'Fecha de vencimiento eliminada.' : 'Fecha de vencimiento actualizada.',
    }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo actualizar la fecha.') }
  }
}