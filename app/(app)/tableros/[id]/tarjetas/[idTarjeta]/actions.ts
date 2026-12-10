
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

type Resultado = {
  ok: boolean
  mensaje: string
}

// verificar permisos sobre la tarjeta

async function verificarTarjeta(
  idTablero: string,
  idTarjeta: string
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data: rol, error: errorRol } = await supabase.rpc(
    'board_role',
    { p_board_id: idTablero }
  )

  if (
    errorRol ||
    (rol !== 'administrador' && rol !== 'miembro')
  ) {
    throw new Error('No tienes permisos.')
  }

  const { data: tarjeta, error } = await supabase
    .from('tarjeta')
    .select('id_tarjeta, id_lista')
    .eq('id_tarjeta', idTarjeta)
    .eq('estado_archivo', false)
    .maybeSingle()

  if (error || !tarjeta) {
    throw new Error('Tarjeta no encontrada.')
  }

  const { data: lista, error: errorLista } = await supabase
    .from('lista')
    .select('id_lista')
    .eq('id_lista', tarjeta.id_lista)
    .eq('id_tablero', idTablero)
    .eq('estado', 'activo')
    .maybeSingle()

  if (errorLista || !lista) {
    throw new Error('Lista no válida.')
  }

  const { data: tablero, error: errorTablero } = await supabase
    .from('tablero')
    .select('id_tablero')
    .eq('id_tablero', idTablero)
    .eq('estado', 'activo')
    .maybeSingle()

  if (errorTablero || !tablero) {
    throw new Error('Tablero no válido.')
  }

  return supabase
}

// asociar etiqueta

export async function asociarEtiqueta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idTarjeta = String(formData.get('id_tarjeta') ?? '')
  const idEtiqueta = String(formData.get('id_etiqueta') ?? '')

  if (!idTablero || !idTarjeta || !idEtiqueta) {
    return {
      ok: false,
      mensaje: 'Datos incompletos.'
    }
  }

  try {
    const supabase = await verificarTarjeta(
      idTablero,
      idTarjeta
    )

    const { data: etiqueta, error: errorEtiqueta } = await supabase
      .from('etiqueta')
      .select('id_etiqueta')
      .eq('id_etiqueta', idEtiqueta)
      .eq('id_tablero', idTablero)
      .maybeSingle()

    if (errorEtiqueta || !etiqueta) {
      return {
        ok: false,
        mensaje: 'La etiqueta no pertenece al tablero.'
      }
    }

    const { error } = await supabase
      .from('tarjeta_etiqueta')
      .insert({
        id_tarjeta: idTarjeta,
        id_etiqueta: idEtiqueta
      })

    if (error) {
      if (error.code === '23505') {
        return {
          ok: false,
          mensaje: 'La tarjeta ya tiene esta etiqueta.'
        }
      }

      throw error
    }

    revalidatePath(
      `/tableros/${idTablero}/tarjetas/${idTarjeta}`
    )

    return {
      ok: true,
      mensaje: 'Etiqueta asociada correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo asociar la etiqueta.'
    }
  }
}

// desasociar etiqueta

export async function desasociarEtiqueta(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idTarjeta = String(formData.get('id_tarjeta') ?? '')
  const idEtiqueta = String(formData.get('id_etiqueta') ?? '')

  if (!idTablero || !idTarjeta || !idEtiqueta) {
    return {
      ok: false,
      mensaje: 'Datos incompletos.'
    }
  }

  try {
    const supabase = await verificarTarjeta(
      idTablero,
      idTarjeta
    )

    const { data, error } = await supabase
      .from('tarjeta_etiqueta')
      .delete()
      .eq('id_tarjeta', idTarjeta)
      .eq('id_etiqueta', idEtiqueta)
      .select('id_etiqueta')
      .single()

    if (error || !data) {
      throw error ?? new Error('Asociación no encontrada.')
    }

    revalidatePath(
      `/tableros/${idTablero}/tarjetas/${idTarjeta}`
    )

    return {
      ok: true,
      mensaje: 'Etiqueta desasociada correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo desasociar la etiqueta.'
    }
  }
}

// listar etiquetas de una tarjeta

export async function listarEtiquetasTarjeta(
  idTarjeta: string
) {

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data, error } = await supabase
    .from('tarjeta_etiqueta')
    .select('id_etiqueta')
    .eq('id_tarjeta', idTarjeta)

  if (error) throw error

  return data ?? []
  
}

// crear elemento del checklist

export async function crearElemento(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idTarjeta = String(formData.get('id_tarjeta') ?? '')
  const descripcion = String(formData.get('descripcion') ?? '').trim()

  if (!idTablero || !idTarjeta ||
      !descripcion || descripcion.length > 200) {
    return {
      ok: false,
      mensaje: 'Datos no válidos.'
    }
  }

  try {
    const supabase = await verificarTarjeta(
      idTablero,
      idTarjeta
    )

    const { error } = await supabase
      .from('elemento_verf')
      .insert({
        id_tarjeta: idTarjeta,
        descripcion,
        estado: 'pendiente'
      })

    if (error) throw error

    revalidatePath(
      `/tableros/${idTablero}/tarjetas/${idTarjeta}`
    )

    return {
      ok: true,
      mensaje: 'Elemento creado correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo crear el elemento.'
    }
  }
}

// listar elementos del checklist

export async function listarElementos(idTarjeta: string) {

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  const { data, error } = await supabase
    .from('elemento_verf')
    .select('id_elemento, descripcion, estado, creado_en')
    .eq('id_tarjeta', idTarjeta)
    .order('creado_en', { ascending: true })
    .order('id_elemento', { ascending: true })

  if (error) throw error

  return data ?? []
}

// editar elemento

export async function editarElemento(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idTarjeta = String(formData.get('id_tarjeta') ?? '')
  const idElemento = String(formData.get('id_elemento') ?? '')
  const descripcion = String(formData.get('descripcion') ?? '').trim()

  if (!idTablero || !idTarjeta || !idElemento ||
      !descripcion || descripcion.length > 200) {
    return {
      ok: false,
      mensaje: 'Datos no válidos.'
    }
  }

  try {
    const supabase = await verificarTarjeta(
      idTablero,
      idTarjeta
    )

    const { data, error } = await supabase
      .from('elemento_verf')
      .update({ descripcion })
      .eq('id_elemento', idElemento)
      .eq('id_tarjeta', idTarjeta)
      .select('id_elemento')
      .single()

    if (error || !data) {
      throw error ?? new Error('Elemento no encontrado.')
    }

    revalidatePath(
      `/tableros/${idTablero}/tarjetas/${idTarjeta}`
    )

    return {
      ok: true,
      mensaje: 'Elemento actualizado correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo editar el elemento.'
    }
  }
}

// cambiar estado del elemento

export async function cambiarEstadoElemento(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idTarjeta = String(formData.get('id_tarjeta') ?? '')
  const idElemento = String(formData.get('id_elemento') ?? '')
  const estado = String(formData.get('estado') ?? '')

  if (!idTablero || !idTarjeta || !idElemento ||
      (estado !== 'pendiente' && estado !== 'completado')) {
    return {
      ok: false,
      mensaje: 'Datos no válidos.'
    }
  }

  try {
    const supabase = await verificarTarjeta(
      idTablero,
      idTarjeta
    )

    const { data, error } = await supabase
      .from('elemento_verf')
      .update({ estado })
      .eq('id_elemento', idElemento)
      .eq('id_tarjeta', idTarjeta)
      .select('id_elemento')
      .single()

    if (error || !data) {
      throw error ?? new Error('Elemento no encontrado.')
    }

    revalidatePath(
      `/tableros/${idTablero}/tarjetas/${idTarjeta}`
    )

    return {
      ok: true,
      mensaje: 'Estado actualizado correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo cambiar el estado.'
    }
  }
}

export async function eliminarElemento(
  _prevState: Resultado,
  formData: FormData
): Promise<Resultado> {

  const idTablero = String(formData.get('id_tablero') ?? '')
  const idTarjeta = String(formData.get('id_tarjeta') ?? '')
  const idElemento = String(formData.get('id_elemento') ?? '')

  if (!idTablero || !idTarjeta || !idElemento) {
    return {
      ok: false,
      mensaje: 'Datos incompletos.'
    }
  }

  try {
    const supabase = await verificarTarjeta(
      idTablero,
      idTarjeta
    )

    const { data, error } = await supabase
      .from('elemento_verf')
      .delete()
      .eq('id_elemento', idElemento)
      .eq('id_tarjeta', idTarjeta)
      .select('id_elemento')
      .single()

    if (error || !data) {
      throw error ?? new Error('Elemento no encontrado.')
    }

    revalidatePath(
      `/tableros/${idTablero}/tarjetas/${idTarjeta}`
    )

    return {
      ok: true,
      mensaje: 'Elemento eliminado correctamente.'
    }

  } catch (error) {
    console.error(error)

    return {
      ok: false,
      mensaje: 'No se pudo eliminar el elemento.'
    }
  }
}

// ⋆˙⟡ editar título, descripción y fecha de vencimiento de la tarjeta (issue #21)
export async function actualizarDetalleTarjeta(
	_prevState: Resultado,
	formData: FormData
): Promise<Resultado> {
	const idTablero = String(formData.get('id_tablero') ?? '')
	const idTarjeta = String(formData.get('id_tarjeta') ?? '')
	const titulo = String(formData.get('titulo') ?? '').trim()
	const descripcion = String(formData.get('descripcion') ?? '').trim()
	const fechaVencimiento = String(formData.get('fecha_vencimiento') ?? '').trim()

	if (!idTablero || !idTarjeta || !titulo) {
		return { ok: false, mensaje: 'El título es obligatorio.' }
	}

	try {
		const supabase = await verificarTarjeta(idTablero, idTarjeta)

		const { error } = await supabase
			.from('tarjeta')
			.update({
				titulo,
				descripcion: descripcion || null,
				fecha_vencimiento: fechaVencimiento || null
			})
			.eq('id_tarjeta', idTarjeta)

		if (error) throw error

		revalidatePath(`/tableros/${idTablero}`)
		revalidatePath(`/tableros/${idTablero}/tarjetas/${idTarjeta}`)

		return { ok: true, mensaje: 'Cambios guardados correctamente.' }
	} catch (error) {
		console.error(error)
		return { ok: false, mensaje: 'No se pudo actualizar la tarjeta.' }
	}
}

// .✦ ݁˖ listar comentarios de la tarjeta con nombre del autor (issue #23)
export async function listarComentarios(idTarjeta: string) {
	const supabase = await createClient()
	const { data: { user } } = await supabase.auth.getUser()

	if (!user) throw new Error('Debes iniciar sesión.')

	const { data: comentarios, error } = await supabase
		.from('comentario')
		.select('id_comentario, id_usuario, contenido, fecha_publicacion')
		.eq('id_tarjeta', idTarjeta)
		.order('fecha_publicacion', { ascending: false })

	if (error) throw error
	if (!comentarios || comentarios.length === 0) return []

	const ids = [...new Set(comentarios.map((c) => c.id_usuario))]
	const { data: usuarios } = await supabase
		.from('usuario')
		.select('id_usuario, nombre, correo')
		.in('id_usuario', ids)

	const mapaUsuarios = new Map(
		(usuarios ?? []).map((u) => [u.id_usuario, u])
	)

	return comentarios.map((c) => {
		const autor = mapaUsuarios.get(c.id_usuario)
		return {
			...c,
			autor_nombre: autor?.nombre ?? autor?.correo ?? 'Usuario'
		}
	})
}

// ✮⋆˙ crear comentario en la tarjeta (issue #23)
export async function crearComentario(
	_prevState: Resultado,
	formData: FormData
): Promise<Resultado> {
	const idTablero = String(formData.get('id_tablero') ?? '')
	const idTarjeta = String(formData.get('id_tarjeta') ?? '')
	const contenido = String(formData.get('contenido') ?? '').trim()

	if (!idTablero || !idTarjeta || !contenido) {
		return { ok: false, mensaje: 'Escribe un comentario antes de enviar.' }
	}

	try {
		const supabase = await verificarTarjeta(idTablero, idTarjeta)
		const { data: { user } } = await supabase.auth.getUser()

		if (!user) throw new Error('Sesión no válida.')

		const { error } = await supabase
			.from('comentario')
			.insert({
				id_tarjeta: idTarjeta,
				id_usuario: user.id,
				contenido
			})

		if (error) throw error

		revalidatePath(`/tableros/${idTablero}/tarjetas/${idTarjeta}`)
		return { ok: true, mensaje: 'Comentario publicado.' }
	} catch (error) {
		console.error(error)
		return { ok: false, mensaje: 'No se pudo publicar el comentario.' }
	}
}

// ⋆˙⟡ eliminar comentario propio o como administrador
export async function eliminarComentario(
	_prevState: Resultado,
	formData: FormData
): Promise<Resultado> {
	const idTablero = String(formData.get('id_tablero') ?? '')
	const idTarjeta = String(formData.get('id_tarjeta') ?? '')
	const idComentario = String(formData.get('id_comentario') ?? '')

	if (!idTablero || !idTarjeta || !idComentario) {
		return { ok: false, mensaje: 'Datos incompletos.' }
	}

	try {
		const supabase = await createClient()
		const { error } = await supabase
			.from('comentario')
			.delete()
			.eq('id_comentario', idComentario)
			.eq('id_tarjeta', idTarjeta)

		if (error) throw error

		revalidatePath(`/tableros/${idTablero}/tarjetas/${idTarjeta}`)
		return { ok: true, mensaje: 'Comentario eliminado.' }
	} catch (error) {
		console.error(error)
		return { ok: false, mensaje: 'No se pudo eliminar el comentario.' }
	}
}