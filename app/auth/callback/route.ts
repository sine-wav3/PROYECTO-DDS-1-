// app/auth/callback/route.ts
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/utils/supabase/server'
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/actualizar-contrasena'

  // Validar que el destino sea una ruta interna
  const destino =
    next.startsWith('/') && !next.startsWith('//')
      ? next
      : '/actualizar-contrasena'

  // Verificar y establecer la sesión de recuperación
  if (code) {
    const supabase = await createClient()

    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      return NextResponse.redirect(`${origin}${destino}`)
    }
  }

  // Si el enlace no es válido o ha expirado
  return NextResponse.redirect(
    `${origin}/recuperar-contrasena?error=enlace-invalido`
  )
}
