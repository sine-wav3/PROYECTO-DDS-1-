'use server'

import {
  leerTexto,
  mensajeDe,
  PUEDE_LEER,
  revalidarTablero,
  verificarTarjeta,
  type Resultado,
} from '@/utils/permisos'

// Lectura: los tres roles pueden ver los comentarios
export async function listarComentarios(idTablero: string, idTarjeta: string) {
  const { supabase } = await verificarTarjeta(idTablero, idTarjeta, PUEDE_LEER)

  const { data, error } = await supabase
    .from('comentario')
    .select('id_comentario, id_usuario, contenido, fecha_publicacion, usuario ( nombre )')
    .eq('id_tarjeta', idTarjeta)
    .order('fecha_publicacion', { ascending: true })

  if (error) throw error
  return data ?? []
}

// Campos del formulario: id_tablero, id_tarjeta, contenido
// Solo administrador y miembro comentan; el observador queda fuera.
export async function agregarComentario(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {
  const idTablero = leerTexto(formData, 'id_tablero')
  const idTarjeta = leerTexto(formData, 'id_tarjeta')
  const contenido = leerTexto(formData, 'contenido')

  if (!idTablero || !idTarjeta) {
    return { ok: false, mensaje: 'Datos incompletos.' }
  }
  if (contenido.length < 1 || contenido.length > 2000) {
    return { ok: false, mensaje: 'El comentario debe tener entre 1 y 2000 caracteres.' }
  }

  try {
    const { supabase, userId } = await verificarTarjeta(idTablero, idTarjeta)

    const { error } = await supabase.from('comentario').insert({
      id_tarjeta: idTarjeta,
      id_usuario: userId, // siempre el usuario de la sesión, nunca uno enviado por el cliente
      contenido,
    })
    if (error) throw error

    revalidarTablero(idTablero, idTarjeta)
    return { ok: true, mensaje: 'Comentario agregado.' }
  } catch (error) {
    console.error(error)
    return { ok: false, mensaje: mensajeDe(error, 'No se pudo agregar el comentario.') }
  }
}