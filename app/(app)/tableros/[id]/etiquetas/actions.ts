
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

type Resultado = {
  ok: boolean
  mensaje: string
}

// verificar permisos de usuario en el tablero

async function verificarPermisos(
  idTablero: string,
  soloAdmin: boolean
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data: rol, error } = await supabase.rpc(
    'board_role',
    { p_board_id: idTablero }
  )

  if (error) throw error

  if (
    rol !== 'administrador' &&
    (soloAdmin || rol !== 'miembro')
  ) {
    throw new Error('No tienes permisos.')
  }

  const { data: tablero, error: errorTablero } = await supabase
    .from('tablero')
    .select('id_tablero')
    .eq('id_tablero', idTablero)
    .eq('estado', 'activo')
    .maybeSingle()

  if (errorTablero || !tablero) {
    throw new Error('El tablero no está activo.')
  }

  return supabase
}

//validar nombre y color de etiqueta

function validarEtiqueta(nombre: string, color: string) {
  return (
    nombre.length >= 1 &&
    nombre.length <= 40 &&
    /^#[0-9A-Fa-f]{6}$/.test(color)
  )
}

//crear etiqueta

export async function crearEtiqueta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const nombre = String(formData.get('nombre') ?? '').trim()
  const color = String(formData.get('color') ?? '')

  if (!idTablero || !validarEtiqueta(nombre, color)) {
    return {
      ok: false,
      mensaje: 'Nombre o color no válido.'
    }
  }

  try {
    const supabase = await verificarPermisos(idTablero, false)

    const { error } = await supabase
      .from('etiqueta')
      .insert({
        id_tablero: idTablero,
        nombre,
        color
      })

    if (error) {
      if (error.code === '23505') {
        return {
          ok: false,
          mensaje: 'Ya existe una etiqueta con ese nombre.'
        }
      }

      throw error
    }

    revalidatePath(`/tableros/${idTablero}`)

    return {
      ok: true,
      mensaje: 'Etiqueta creada correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo crear la etiqueta.'
    }
  }
}

// listar etiquetas de un tablero

export async function listarEtiquetas(idTablero: string) {

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data, error } = await supabase
    .from('etiqueta')
    .select('id_etiqueta, id_tablero, nombre, color')
    .eq('id_tablero', idTablero)
    .order('nombre', { ascending: true })

  if (error) throw error

  return data ?? []
}

// editar etiqueta

export async function editarEtiqueta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idEtiqueta = String(formData.get('id_etiqueta') ?? '')
  const nombre = String(formData.get('nombre') ?? '').trim()
  const color = String(formData.get('color') ?? '')

  if (!idTablero || !idEtiqueta ||
      !validarEtiqueta(nombre, color)) {
    return {
      ok: false,
      mensaje: 'Datos no válidos.'
    }
  }

  try {
    const supabase = await verificarPermisos(idTablero, true)

    const { data, error } = await supabase
      .from('etiqueta')
      .update({ nombre, color })
      .eq('id_etiqueta', idEtiqueta)
      .eq('id_tablero', idTablero)
      .select('id_etiqueta')
      .single()

    if (error || !data) {
      throw error ?? new Error('Etiqueta no encontrada.')
    }

    revalidatePath(`/tableros/${idTablero}`)

    return {
      ok: true,
      mensaje: 'Etiqueta actualizada correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo editar la etiqueta.'
    }
  }
}

// eliminar etiqueta

export async function eliminarEtiqueta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idEtiqueta = String(formData.get('id_etiqueta') ?? '')

  if (!idTablero || !idEtiqueta) {
    return {
      ok: false,
      mensaje: 'Datos incompletos.'
    }
  }

  try {
    const supabase = await verificarPermisos(idTablero, true)

    const { data, error } = await supabase
      .from('etiqueta')
      .delete()
      .eq('id_etiqueta', idEtiqueta)
      .eq('id_tablero', idTablero)
      .select('id_etiqueta')
      .single()

    if (error || !data) {
      throw error ?? new Error('Etiqueta no encontrada.')
    }

    revalidatePath(`/tableros/${idTablero}`)

    return {
      ok: true,
      mensaje: 'Etiqueta eliminada correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo eliminar la etiqueta.'
    }
  }
}
