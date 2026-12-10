import { revalidatePath } from 'next/cache'
import { createClient } from '@/utils/supabase/server'

export type Rol = 'administrador' | 'miembro' | 'observador'

export const PUEDE_LEER: Rol[] = ['administrador', 'miembro', 'observador']
export const PUEDE_EDITAR: Rol[] = ['administrador', 'miembro']
export const SOLO_ADMIN: Rol[] = ['administrador']

// Misma forma de respuesta que usa Nicolás
export type Resultado = {
  ok: boolean
  mensaje: string
}

// Error con mensaje seguro para mostrarle al usuario
export class ErrorPermiso extends Error {}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function esUuid(valor: unknown): valor is string {
  return typeof valor === 'string' && UUID_REGEX.test(valor)
}

export function leerTexto(formData: FormData, campo: string): string {
  return String(formData.get(campo) ?? '').trim()
}

// Decide qué mensaje ver el usuario:
// - errores de permisos nuestros
// - errores lanzados por triggers/funciones SQL (código P0001), como el límite WIP
// - cualquier otro error: mensaje genérico
export function mensajeDe(error: unknown, porDefecto: string): string {
  if (error instanceof ErrorPermiso) return error.message
  if (typeof error === 'object' && error !== null) {
    const e = error as { code?: string; message?: string }
    if (e.code === 'P0001' && e.message) return e.message
  }
  return porDefecto
}

export function revalidarTablero(idTablero: string, idTarjeta?: string) {
  revalidatePath(`/tableros/${idTablero}`)
  if (idTarjeta) {
    revalidatePath(`/tableros/${idTablero}/tarjetas/${idTarjeta}`)
  }
}

// Verifica sesión + rol en el tablero (usando board_role, igual que Nicolás).
// Lanza ErrorPermiso si algo no cumple; si todo va bien devuelve el cliente.
export async function verificarRol(
  idTablero: string,
  permitidos: Rol[],
  exigirTableroActivo = true
) {
  if (!esUuid(idTablero)) throw new ErrorPermiso('Tablero inválido.')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new ErrorPermiso('Debes iniciar sesión.')

  const { data: rol, error } = await supabase.rpc('board_role', {
    p_board_id: idTablero,
  })
  if (error || !rol) throw new ErrorPermiso('No perteneces a este tablero.')

  if (!permitidos.includes(rol as Rol)) {
    throw new ErrorPermiso('Tu rol no permite realizar esta acción.')
  }

  if (exigirTableroActivo) {
    const { data: tablero } = await supabase
      .from('tablero')
      .select('id_tablero')
      .eq('id_tablero', idTablero)
      .eq('estado', 'activo')
      .maybeSingle()
    if (!tablero) throw new ErrorPermiso('El tablero no está activo.')
  }

  return { supabase, userId: user.id, rol: rol as Rol }
}

// Igual que verificarRol, pero además comprueba que la tarjeta exista,
// no esté archivada y pertenezca a una lista activa de ESE tablero.
export async function verificarTarjeta(
  idTablero: string,
  idTarjeta: string,
  permitidos: Rol[] = PUEDE_EDITAR
) {
  if (!esUuid(idTarjeta)) throw new ErrorPermiso('Tarjeta inválida.')

  const acceso = await verificarRol(idTablero, permitidos)

  const { data, error } = await acceso.supabase
    .from('tarjeta')
    .select('id_tarjeta, lista!inner ( id_tablero, estado )')
    .eq('id_tarjeta', idTarjeta)
    .eq('estado_archivo', false)
    .eq('lista.id_tablero', idTablero)
    .eq('lista.estado', 'activo')
    .maybeSingle()

  if (error || !data) {
    throw new ErrorPermiso('La tarjeta no existe en este tablero.')
  }
  return acceso
}