
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

type Resultado = {
  ok: boolean
  mensaje: string
}

async function verificarAdministrador(idTablero: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data: rol, error } = await supabase.rpc(
    'board_role',
    { p_board_id: idTablero }
  )

  if (error || rol !== 'administrador') {
    throw new Error('No tienes permisos de administrador.')
  }

  return supabase
}

// crear lista

export async function crearLista(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const nombre = String(formData.get('nombre') ?? '').trim()

  if (!idTablero || !nombre) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { data: ultimaLista, error: errorConsulta } =
      await supabase
        .from('lista')
        .select('posicion')
        .eq('id_tablero', idTablero)
        .order('posicion', { ascending: false })
        .limit(1)
        .maybeSingle()

    if (errorConsulta) throw errorConsulta

    const posicion = Number(ultimaLista?.posicion ?? 0) + 1000

    const { error } = await supabase
      .from('lista')
      .insert({
        id_tablero: idTablero,
        nombre,
        posicion,
        estado: 'activo',
        wip_limite: null
      })

    if (error) throw error

    revalidatePath(`/tableros/${idTablero}`)

    return { ok: true, mensaje: 'Lista creada correctamente.' }

  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo crear la lista.' }
  }
}

// listar listas

export async function listarListas(idTablero: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data, error } = await supabase
    .from('lista')
    .select('*')
    .eq('id_tablero', idTablero)
    .eq('estado', 'activo')
    .order('posicion', { ascending: true })
    .order('id_lista', { ascending: true })

  if (error) throw error

  return data ?? []
}

// renombrar lista

export async function renombrarLista(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idLista = String(formData.get('id_lista') ?? '')
  const nombre = String(formData.get('nombre') ?? '').trim()

  if (!idTablero || !idLista || !nombre) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { data, error } = await supabase
      .from('lista')
      .update({ nombre })
      .eq('id_lista', idLista)
      .eq('id_tablero', idTablero)
      .eq('estado', 'activo')
      .select('id_lista')
      .single()

    if (error || !data) throw error ?? new Error('Lista no encontrada.')

    revalidatePath(`/tableros/${idTablero}`)

    return { ok: true, mensaje: 'Lista renombrada.' }

  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo renombrar.' }
  }
}

// reordenar lista

export async function reordenarLista(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idLista = String(formData.get('id_lista') ?? '')
  const valor = String(formData.get('posicion') ?? '').trim()
  const posicion = Number(valor)

  if (!idTablero || !idLista || !valor ||
      !Number.isFinite(posicion)) {
    return { ok: false, mensaje: 'Posición no válida.' }
  }

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { data, error } = await supabase
      .from('lista')
      .update({ posicion })
      .eq('id_lista', idLista)
      .eq('id_tablero', idTablero)
      .eq('estado', 'activo')
      .select('id_lista')
      .single()

    if (error || !data) throw error ?? new Error('Lista no encontrada.')

    revalidatePath(`/tableros/${idTablero}`)

    return { ok: true, mensaje: 'Posición actualizada.' }

  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo reordenar.' }
  }
}

// archivar lista

export async function archivarLista(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idLista = String(formData.get('id_lista') ?? '')

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { data, error } = await supabase
      .from('lista')
      .update({ estado: 'archivado' })
      .eq('id_lista', idLista)
      .eq('id_tablero', idTablero)
      .eq('estado', 'activo')
      .select('id_lista')
      .single()

    if (error || !data) throw error ?? new Error('Lista no encontrada.')

    revalidatePath(`/tableros/${idTablero}`)

    return { ok: true, mensaje: 'Lista archivada.' }

  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo archivar.' }
  }
}

// configurar wip

export async function configurarWip(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idLista = String(formData.get('id_lista') ?? '')
  const valor = String(formData.get('wip_limite') ?? '').trim()

  const wip = valor === '' ? null : Number(valor)

  if (wip !== null &&
      (!Number.isInteger(wip) || wip <= 0 || wip > 2147483647)) {
    return {
      ok: false,
      mensaje: 'El WIP debe ser un entero mayor que cero.'
    }
  }

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { data, error } = await supabase
      .from('lista')
      .update({ wip_limite: wip })
      .eq('id_lista', idLista)
      .eq('id_tablero', idTablero)
      .eq('estado', 'activo')
      .select('id_lista')
      .single()

    if (error || !data) throw error ?? new Error('Lista no encontrada.')

    revalidatePath(`/tableros/${idTablero}`)

    return { ok: true, mensaje: 'Límite WIP actualizado.' }

  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo configurar el WIP.' }
  }
}
