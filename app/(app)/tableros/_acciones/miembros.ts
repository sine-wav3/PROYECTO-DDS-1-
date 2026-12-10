'use server'

import {
  esUuid,
  leerTexto,
  mensajeDe,
  PUEDE_LEER,
  revalidarTablero,
  SOLO_ADMIN,
  verificarRol,
  type Resultado,
} from '@/utils/permisos'

const ROLES_VALIDOS = ['administrador', 'miembro', 'observador']
const CORREO_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Lectura: devuelve [{ id_usuario, nombre, correo, rol, creado_en }]
export async function listarMiembros(idTablero: string) {
  const { supabase } = await verificarRol(idTablero, PUEDE_LEER, false)

  const { data, error } = await supabase.rpc('listar_miembros', {
    p_tablero: idTablero,
  })
  if (error) throw error

  return data ?? []
}

// Campos del formulario: id_tablero, correo, rol
export async function invitarMiembro(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const correo = leerTexto(formData, 'correo').toLowerCase()
  const rol = leerTexto(formData, 'rol')

  if (!idTablero || !correo || !rol) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }
  if (!CORREO_REGEX.test(correo)) {
    return { ok: false, mensaje: 'Correo inválido.' }
  }
  if (!ROLES_VALIDOS.includes(rol)) {
    return { ok: false, mensaje: 'Rol inválido.' }
  }

  try {
    const { supabase } = await verificarRol(idTablero, SOLO_ADMIN)

    const { error } = await supabase.rpc('invitar_miembro', {
      p_tablero: idTablero,
      p_correo: correo,
      p_rol: rol,
    })
    if (error) throw error

    revalidarTablero(idTablero)
    return { ok: true, mensaje: 'Miembro invitado correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo invitar al miembro.') }
  }
}

// Campos del formulario: id_tablero, id_usuario, rol
export async function cambiarRolMiembro(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idUsuario = leerTexto(formData, 'id_usuario')
  const rol = leerTexto(formData, 'rol')

  if (!idTablero || !esUuid(idUsuario)) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }
  if (!ROLES_VALIDOS.includes(rol)) {
    return { ok: false, mensaje: 'Rol inválido.' }
  }

  try {
    const { supabase } = await verificarRol(idTablero, SOLO_ADMIN)

    const { error } = await supabase.rpc('cambiar_rol_miembro', {
      p_tablero: idTablero,
      p_usuario: idUsuario,
      p_rol: rol,
    })
    // Si era el último administrador, el trigger lanza un error con su mensaje
    if (error) throw error

    revalidarTablero(idTablero)
    return { ok: true, mensaje: 'Rol actualizado correctamente.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo cambiar el rol.') }
  }
}

// Campos del formulario: id_tablero, id_usuario
// El admin saca a cualquiera; un miembro solo puede salirse él mismo.
// Esa regla la valida la función SQL quitar_miembro.
export async function quitarMiembro(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idUsuario = leerTexto(formData, 'id_usuario')

  if (!idTablero || !esUuid(idUsuario)) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }

  try {
    const { supabase } = await verificarRol(idTablero, PUEDE_LEER, false)

    const { error } = await supabase.rpc('quitar_miembro', {
      p_tablero: idTablero,
      p_usuario: idUsuario,
    })
    if (error) throw error

    revalidarTablero(idTablero)
    return { ok: true, mensaje: 'Miembro eliminado del tablero.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo quitar al miembro.') }
  }
}