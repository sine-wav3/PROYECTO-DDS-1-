
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

type Resultado = {
  ok: boolean
  mensaje: string
}

export async function crearTablero(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const nombre = String(formData.get('nombre') ?? '').trim()

  if (!nombre) {
    return { ok: false, mensaje: 'El nombre es obligatorio.' }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, mensaje: 'Debes iniciar sesión.' }
  }

  const { error } = await supabase
    .from('tablero')
    .insert({
      nombre,
      estado: 'activo'
    })

  if (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo crear el tablero.' }
  }

  revalidatePath('/tableros')

  return { ok: true, mensaje: 'Tablero creado correctamente.' }
}

export async function renombrarTablero(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const id = String(formData.get('id_tablero') ?? '')
  const nombre = String(formData.get('nombre') ?? '').trim()

  if (!id || !nombre) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, mensaje: 'Debes iniciar sesión.' }
  }

  const { data: rol, error: errorRol } = await supabase
    .rpc('board_role', { p_board_id: id })

  if (errorRol || rol !== 'administrador') {
    return { ok: false, mensaje: 'No tienes permisos.' }
  }

  const { data, error } = await supabase
    .from('tablero')
    .update({ nombre })
    .eq('id_tablero', id)
    .eq('estado', 'activo')
    .select('id_tablero')
    .maybeSingle()

  if (error || !data) {
    return { ok: false, mensaje: 'No se pudo renombrar el tablero.' }
  }

  revalidatePath('/tableros')

  return { ok: true, mensaje: 'Tablero renombrado correctamente.' }
}

export async function archivarTablero(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const id = String(formData.get('id_tablero') ?? '')

  if (!id) {
    return { ok: false, mensaje: 'Tablero no válido.' }
  }

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { ok: false, mensaje: 'Debes iniciar sesión.' }
  }

  const { data: rol, error: errorRol } = await supabase
    .rpc('board_role', { p_board_id: id })

  if (errorRol || rol !== 'administrador') {
    return { ok: false, mensaje: 'No tienes permisos.' }
  }

  const { data, error } = await supabase
    .from('tablero')
    .update({ estado: 'archivado' })
    .eq('id_tablero', id)
    .eq('estado', 'activo')
    .select('id_tablero')
    .maybeSingle()

  if (error || !data) {
    return { ok: false, mensaje: 'No se pudo archivar el tablero.' }
  }

  revalidatePath('/tableros')

  return { ok: true, mensaje: 'Tablero archivado correctamente.' }
}

export async function listarTableros() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data, error } = await supabase
    .from('tablero')
    .select('id_tablero, nombre, estado, creado_en')
    .eq('estado', 'activo')
    .order('creado_en', { ascending: false })

  if (error) {
    throw new Error('No se pudieron consultar los tableros.')
  }

  return data ?? []
}
