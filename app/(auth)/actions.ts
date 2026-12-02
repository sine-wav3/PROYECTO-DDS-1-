// app/(auth)/actions.ts
'use server'
import { z } from 'zod'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

type Resultado = { error?: string; ok?: string } | null

const schemaRegistro = z.object({
  nombre:   z.string().trim().min(2, 'El nombre es muy corto').max(80),
  correo:   z.string().trim().toLowerCase().email('Correo inválido'),
  password: z.string().min(8, 'Mínimo 8 caracteres').max(72), // bcrypt ignora bytes >72
})
const schemaLogin = z.object({
  correo:   z.string().trim().toLowerCase().email(),
  password: z.string().min(1, 'Escribe tu contraseña'),
})

export async function registrar(_prev: Resultado, formData: FormData): Promise<Resultado> {
  const p = schemaRegistro.safeParse({
    nombre: formData.get('nombre'),
    correo: formData.get('correo'),
    password: formData.get('password'),
  })
  if (!p.success) return { error: p.error.issues[0]?.message ?? 'Datos inválidos.' }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email: p.data.correo,
    password: p.data.password,                 // viaja a Auth; no se guarda ni se loguea
    options: { data: { nombre: p.data.nombre } }, // lo lee tu trigger fn_crear_usuario_publico
  })
  if (error) return { error: 'No fue posible crear la cuenta.' }            // mensaje genérico
  if (data.user && data.user.identities?.length === 0)
    return { error: 'Ese correo ya tiene una cuenta.' }                     // duplicado (HU-01 CA-2)
  if (!data.session)                                                         // Camino 2 de la Fase 2
    return { ok: 'Te enviamos un correo para confirmar tu cuenta.' }
  redirect('/tableros')                        // ✅ FUERA de try/catch: redirect lanza una señal interna
}

export async function iniciarSesion(_prev: Resultado, formData: FormData): Promise<Resultado> {
  const p = schemaLogin.safeParse({
    correo: formData.get('correo'),
    password: formData.get('password'),
  })
  if (!p.success) return { error: 'Datos inválidos.' }
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: p.data.correo, password: p.data.password,
  })
  if (error) return { error: 'Correo o contraseña incorrectos.' }           // no revela si el correo existe (HU-02 CA-2)
  redirect('/tableros')
}

export async function cerrarSesion(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}