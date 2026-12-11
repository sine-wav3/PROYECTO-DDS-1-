// app/(auth)/actions.ts
'use server'
import { z } from 'zod'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

type Resultado = { error?: string; ok?: string } | null

const schemaRegistro = z.object({
  nombre: z.string().trim().min(2, 'El nombre es muy corto').max(80),
  correo: z.string().trim().toLowerCase().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(72),
})

const schemaLogin = z.object({
  correo: z.string().trim().toLowerCase().email(),
  password: z.string().min(1, 'Escribe tu contraseña'),
})

const schemaRecuperacion = z.object({
  correo: z.string().trim().toLowerCase().email('Correo inválido'),
})

export async function registrar(
  _prev: Resultado,
  formData: FormData
): Promise<Resultado> {
  const p = schemaRegistro.safeParse({
    nombre: formData.get('nombre'),
    correo: formData.get('correo'),
    password: formData.get('password'),
  })

  if (!p.success) {
    return { error: p.error.issues[0]?.message ?? 'Datos inválidos.' }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signUp({
    email: p.data.correo,
    password: p.data.password,
    options: {
      data: { nombre: p.data.nombre },
    },
  })

  if (error) {
    return { error: 'No fue posible crear la cuenta.' }
  }

  if (data.user && data.user.identities?.length === 0) {
    return { error: 'Ese correo ya tiene una cuenta.' }
  }

  if (!data.session) {
    return { ok: 'Te enviamos un correo para confirmar tu cuenta.' }
  }

  redirect('/tableros')
}

export async function iniciarSesion(
  _prev: Resultado,
  formData: FormData
): Promise<Resultado> {
  const p = schemaLogin.safeParse({
    correo: formData.get('correo'),
    password: formData.get('password'),
  })

  if (!p.success) {
    return { error: 'Datos inválidos.' }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: p.data.correo,
    password: p.data.password,
  })

  if (error) {
    return { error: 'Correo o contraseña incorrectos.' }
  }

  redirect('/tableros')
}

export async function recuperarContrasena(
  _prev: Resultado,
  formData: FormData
): Promise<Resultado> {
  const p = schemaRecuperacion.safeParse({
    correo: formData.get('correo'),
  })

  if (!p.success) {
    return { error: 'Ingresa un correo electrónico válido.' }
  }

  const supabase = await createClient()

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  const { error } = await supabase.auth.resetPasswordForEmail(
    p.data.correo,
    {
      redirectTo: `${siteUrl}/auth/callback?next=/actualizar-contrasena`,
    }
  )

  if (error) {
    return { error: 'No fue posible enviar el correo de recuperación.' }
  }

  return {
    ok: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.',
  }
}

export async function cerrarSesion(): Promise<void> {
  const supabase = await createClient()

  await supabase.auth.signOut()

  redirect('/login')
}


const schemaNuevaContrasena = z.object({
  password: z.string().min(8, 'La contraseña debe tener mínimo 8 caracteres').max(72),
  confirmarPassword: z.string(),
}).refine(
  (data) => data.password === data.confirmarPassword,
  {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmarPassword'],
  }
)

export async function actualizarContrasena(
  _prev: Resultado,
  formData: FormData
): Promise<Resultado> {
  const p = schemaNuevaContrasena.safeParse({
    password: formData.get('password'),
    confirmarPassword: formData.get('confirmarPassword'),
  })

  if (!p.success) {
    return { error: p.error.issues[0]?.message ?? 'Datos inválidos.' }
  }

  const supabase = await createClient()

  const { data: { user }, error: userError } = await supabase.auth.getUser()

  if (userError || !user) {
    return { error: 'El enlace de recuperación ha vencido o no es válido. Solicita uno nuevo.' }
  }

  const { error } = await supabase.auth.updateUser({
    password: p.data.password,
  })

  if (error) {
    return { error: 'No fue posible actualizar la contraseña.' }
  }

  await supabase.auth.signOut()

  return {
    ok: 'Tu contraseña fue actualizada correctamente. Ya puedes iniciar sesión.',
  }
}
