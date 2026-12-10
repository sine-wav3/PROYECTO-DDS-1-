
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

// ⋆˙⟡ verificar permisos de edición (administrador o miembro)
async function verificarEditor(idTablero: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Debes iniciar sesión.')

  const { data: rol, error } = await supabase.rpc('board_role', {
    p_board_id: idTablero
  })

  if (error || (rol !== 'administrador' && rol !== 'miembro')) {
    throw new Error('No tienes permisos para editar en este tablero.')
  }

  return supabase
}

// .✦ ݁˖ listar miembros del tablero con sus datos de usuario
export async function listarMiembros(idTablero: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Debes iniciar sesión.')

  const { data: miembros, error } = await supabase
      .from('miembro_tablero')
      .select('id_usuario, rol, creado_en')
      .eq('id_tablero', idTablero)
      .order('creado_en', { ascending: true })

  if (error) throw error
  if (!miembros || miembros.length === 0) return []

  const ids = miembros.map((m) => m.id_usuario)
  const { data: usuarios } = await supabase
      .from('usuario')
      .select('id_usuario, nombre, correo')
      .in('id_usuario', ids)

  const mapaUsuarios = new Map(
      (usuarios ?? []).map((u) => [u.id_usuario, u])
  )

  return miembros.map((m) => {
    const info = mapaUsuarios.get(m.id_usuario)
    return {
      id_usuario: m.id_usuario,
      rol: m.rol as 'administrador' | 'miembro' | 'observador',
      nombre: info?.nombre ?? 'Usuario',
      correo: info?.correo ?? 'Sin correo'
    }
  })
}

// ✮⋆˙ invitar miembro por correo electrónico
export async function invitarMiembro(
    _prevState: Resultado,
    formData: FormData
): Promise<Resultado> {
  const idTablero = String(formData.get('id_tablero') ?? '')
  const correo = String(formData.get('correo') ?? '').trim().toLowerCase()
  const rol = String(formData.get('rol') ?? 'miembro')

  if (!idTablero || !correo) {
    return { ok: false, mensaje: 'El correo es obligatorio.' }
  }

  if (rol !== 'administrador' && rol !== 'miembro' && rol !== 'observador') {
    return { ok: false, mensaje: 'Rol no válido.' }
  }

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { data: usuario, error: errorUsuario } = await supabase
        .from('usuario')
        .select('id_usuario')
        .eq('correo', correo)
        .maybeSingle()

    if (errorUsuario || !usuario) {
      return { ok: false, mensaje: 'No existe un usuario registrado con ese correo.' }
    }

    const { error } = await supabase
        .from('miembro_tablero')
        .insert({
          id_tablero: idTablero,
          id_usuario: usuario.id_usuario,
          rol
        })

    if (error) {
      if (error.code === '23505') {
        return { ok: false, mensaje: 'Ese usuario ya pertenece al tablero.' }
      }
      throw error
    }

    revalidatePath(`/tableros/${idTablero}`)
    return { ok: true, mensaje: 'Miembro invitado correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo invitar al miembro.' }
  }
}

// ⋆˙⟡ cambiar rol de un miembro
export async function cambiarRolMiembro(
    _prevState: Resultado,
    formData: FormData
): Promise<Resultado> {
  const idTablero = String(formData.get('id_tablero') ?? '')
  const idUsuario = String(formData.get('id_usuario') ?? '')
  const rol = String(formData.get('rol') ?? '')

  if (!idTablero || !idUsuario || (rol !== 'administrador' && rol !== 'miembro' && rol !== 'observador')) {
    return { ok: false, mensaje: 'Datos no válidos.' }
  }

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { error } = await supabase
        .from('miembro_tablero')
        .update({ rol })
        .eq('id_tablero', idTablero)
        .eq('id_usuario', idUsuario)

    if (error) throw error

    revalidatePath(`/tableros/${idTablero}`)
    return { ok: true, mensaje: 'Rol actualizado.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo cambiar el rol.' }
  }
}

// .✦ ݁˖ quitar miembro del tablero
export async function quitarMiembro(
    _prevState: Resultado,
    formData: FormData
): Promise<Resultado> {
  const idTablero = String(formData.get('id_tablero') ?? '')
  const idUsuario = String(formData.get('id_usuario') ?? '')

  if (!idTablero || !idUsuario) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  try {
    const supabase = await verificarAdministrador(idTablero)

    const { error } = await supabase
        .from('miembro_tablero')
        .delete()
        .eq('id_tablero', idTablero)
        .eq('id_usuario', idUsuario)

    if (error) throw error

    revalidatePath(`/tableros/${idTablero}`)
    return { ok: true, mensaje: 'Miembro removido del tablero.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo quitar al miembro.' }
  }
}

// ✮⋆˙ crear tarjeta rápida dentro de una lista (validando límite wip)
export async function crearTarjetaRapida(
    _prevState: Resultado,
    formData: FormData
): Promise<Resultado> {
  const idTablero = String(formData.get('id_tablero') ?? '')
  const idLista = String(formData.get('id_lista') ?? '')
  const titulo = String(formData.get('titulo') ?? '').trim()
  const descripcion = String(formData.get('descripcion') ?? '').trim()

  if (!idTablero || !idLista || !titulo) {
    return { ok: false, mensaje: 'El título de la tarjeta es obligatorio.' }
  }

  try {
    const supabase = await verificarEditor(idTablero)

    // verificar límite wip de la lista antes de insertar
    const { data: lista } = await supabase
        .from('lista')
        .select('wip_limite')
        .eq('id_lista', idLista)
        .single()

    if (lista?.wip_limite !== null && lista?.wip_limite !== undefined) {
      const { count } = await supabase
          .from('tarjeta')
          .select('id_tarjeta', { count: 'exact', head: true })
          .eq('id_lista', idLista)
          .eq('estado_archivo', false)

      if ((count ?? 0) >= lista.wip_limite) {
        return {
          ok: false,
          mensaje: `Se alcanzó el límite WIP máximo (${lista.wip_limite}) de esta lista.`
        }
      }
    }

    const { data: ultimaTarjeta } = await supabase
        .from('tarjeta')
        .select('posicion')
        .eq('id_lista', idLista)
        .order('posicion', { ascending: false })
        .limit(1)
        .maybeSingle()

    const posicion = Number(ultimaTarjeta?.posicion ?? 0) + 1000

    const { error } = await supabase
        .from('tarjeta')
        .insert({
          id_lista: idLista,
          titulo,
          descripcion: descripcion || null,
          posicion,
          estado_archivo: false,
          estado_completado: false
        })

    if (error) throw error

    revalidatePath(`/tableros/${idTablero}`)
    return { ok: true, mensaje: 'Tarjeta creada correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: 'No se pudo crear la tarjeta.' }
  }
}