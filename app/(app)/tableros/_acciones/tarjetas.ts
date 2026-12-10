'use server'

import {
  leerTexto,
  mensajeDe,
  PUEDE_EDITAR,
  PUEDE_LEER,
  revalidarTablero,
  verificarRol,
  verificarTarjeta,
  type Resultado,
} from '@/utils/permisos'

// Campos del formulario: id_tablero, id_lista, titulo, descripcion
export async function crearTarjeta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idLista = leerTexto(formData, 'id_lista')
  const titulo = leerTexto(formData, 'titulo')
  const descripcion = leerTexto(formData, 'descripcion')

  if (!idTablero || !idLista) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }
  if (titulo.length < 1 || titulo.length > 200) {
    return { ok: false, mensaje: 'El título debe tener entre 1 y 200 caracteres.' }
  }

  try {
    const { supabase } = await verificarRol(idTablero, PUEDE_EDITAR)

    // La lista debe pertenecer a este tablero y estar activa
    const { data: lista } = await supabase
      .from('lista')
      .select('id_lista')
      .eq('id_lista', idLista)
      .eq('id_tablero', idTablero)
      .eq('estado', 'activo')
      .maybeSingle()
    if (!lista) {
      return { ok: false, mensaje: 'La lista no existe en este tablero.' }
    }

    // La nueva tarjeta va al final de la lista
    const { data: ultima, error: errorPos } = await supabase
      .from('tarjeta')
      .select('posicion')
      .eq('id_lista', idLista)
      .order('posicion', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (errorPos) throw errorPos

    // Si la lista alcanzó su WIP, el trigger fn_validar_wip devuelve el error aquí
    const { error } = await supabase.from('tarjeta').insert({
      id_lista: idLista,
      titulo,
      descripcion: descripcion || null,
      posicion: Number(ultima?.posicion ?? 0) + 1000,
    })
    if (error) throw error

    revalidarTablero(idTablero)
    return { ok: true, mensaje: 'Tarjeta creada correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo crear la tarjeta.') }
  }
}

// Campos del formulario: id_tablero, id_tarjeta, titulo, descripcion
export async function editarTarjeta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idTarjeta = leerTexto(formData, 'id_tarjeta')
  const titulo = leerTexto(formData, 'titulo')
  const descripcion = leerTexto(formData, 'descripcion')

  if (!idTablero || !idTarjeta) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }
  if (titulo.length < 1 || titulo.length > 200) {
    return { ok: false, mensaje: 'El título debe tener entre 1 y 200 caracteres.' }
  }

  try {
    const { supabase } = await verificarTarjeta(idTablero, idTarjeta)

    const { data, error } = await supabase
      .from('tarjeta')
      .update({ titulo, descripcion: descripcion || null })
      .eq('id_tarjeta', idTarjeta)
      .select('id_tarjeta')
      .single()
    if (error || !data) throw error ?? new Error('Tarjeta no encontrada.')

    revalidarTablero(idTablero, idTarjeta)
    return { ok: true, mensaje: 'Tarjeta actualizada correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo editar la tarjeta.') }
  }
}

// Campos del formulario: id_tablero, id_tarjeta
export async function archivarTarjeta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idTarjeta = leerTexto(formData, 'id_tarjeta')

  if (!idTablero || !idTarjeta) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  try {
    const { supabase } = await verificarTarjeta(idTablero, idTarjeta)

    const { data, error } = await supabase
      .from('tarjeta')
      .update({ estado_archivo: true })
      .eq('id_tarjeta', idTarjeta)
      .select('id_tarjeta')
      .single()
    if (error || !data) throw error ?? new Error('Tarjeta no encontrada.')

    revalidarTablero(idTablero)
    return { ok: true, mensaje: 'Tarjeta archivada.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo archivar la tarjeta.') }
  }
}

// Campos del formulario: id_tablero, id_tarjeta, completada ("true" o "false")
export async function marcarCompletada(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idTarjeta = leerTexto(formData, 'id_tarjeta')
  const completada = leerTexto(formData, 'completada')

  if (!idTablero || !idTarjeta || (completada !== 'true' && completada !== 'false')) {
    return { ok: false, mensaje: 'Datos no válidos.' }
  }

  try {
    const { supabase } = await verificarTarjeta(idTablero, idTarjeta)

    const { data, error } = await supabase
      .from('tarjeta')
      .update({ estado_completado: completada === 'true' })
      .eq('id_tarjeta', idTarjeta)
      .select('id_tarjeta')
      .single()
    if (error || !data) throw error ?? new Error('Tarjeta no encontrada.')

    revalidarTablero(idTablero, idTarjeta)
    return { ok: true, mensaje: 'Estado de la tarjeta actualizado.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo actualizar la tarjeta.') }
  }
}

// Lectura: listas activas con sus tarjetas no archivadas, responsables y
// etiquetas, todo en una sola consulta. Devuelve { rol, listas }.
export async function obtenerTableroCompleto(idTablero: string) {
  const { supabase, rol } = await verificarRol(idTablero, PUEDE_LEER, false)

  const { data, error } = await supabase
    .from('lista')
    .select(
      `
      id_lista, nombre, posicion, wip_limite,
      tarjeta (
        id_tarjeta, titulo, descripcion, fecha_vencimiento,
        posicion, estado_completado, estado_archivo,
        responsable ( id_usuario, usuario ( nombre ) ),
        tarjeta_etiqueta ( etiqueta ( id_etiqueta, nombre, color ) )
      )
    `
    )
    .eq('id_tablero', idTablero)
    .eq('estado', 'activo')
    .eq('tarjeta.estado_archivo', false)
    .order('posicion', { ascending: true })
    .order('posicion', { ascending: true, referencedTable: 'tarjeta' })

  if (error) throw error

  return { rol, listas: data ?? [] }
}