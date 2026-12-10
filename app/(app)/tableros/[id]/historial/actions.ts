
'use server'

import { createClient } from '@/utils/supabase/server'

// consultar historial paginado

export async function listarHistorial(
  idTablero: string,
  pagina: number = 1
) {

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Debes iniciar sesión.')
  }

  // verificar que pertenece al tablero

  const { data: esMiembro, error: errorMiembro } =
    await supabase.rpc('is_board_member', {
      p_board_id: idTablero
    })

  if (errorMiembro || !esMiembro) {
    throw new Error('No tienes permisos.')
  }

  // configurar paginacion

  const limite = 10

  if (!Number.isSafeInteger(pagina) || pagina < 1) {
    pagina = 1
  }

  if (pagina > 1000000) {
    throw new Error('Página no válida.')
  }

  const inicio = (pagina - 1) * limite
  const fin = inicio + limite - 1

  // consultar registros

  const { data, error, count } = await supabase
    .from('historial_acciones')
    .select(
      'id_registro, id_usuario, id_tablero, tipo_accion, descripcion_accion, fecha',
      { count: 'exact' }
    )
    .eq('id_tablero', idTablero)
    .order('fecha', { ascending: false })
    .order('id_registro', { ascending: false })
    .range(inicio, fin)

  if (error) {
    console.error(error)
    throw new Error('No se pudo consultar el historial.')
  }

  const total = count ?? 0

  const totalPaginas = Math.max(
    1,
    Math.ceil(total / limite)
  )

  return {
    registros: data ?? [],
    pagina,
    total,
    totalPaginas,
    limite
  }
}
