// utils/supabase/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )

          response = NextResponse.next({ request })

          list.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Verificar la sesión del usuario con Supabase Auth
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Rutas públicas que no requieren iniciar sesión
  const rutasPublicas = [
    '/login',
    '/registro',
    '/recuperar-contrasena',
    '/actualizar-contrasena',
    '/auth',
  ]

  const pathname = request.nextUrl.pathname

  const esPublica = rutasPublicas.some((ruta) =>
    pathname === ruta || pathname.startsWith(`${ruta}/`)
  )

  // Proteger las rutas privadas
  if (!user && !esPublica) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return response
}
