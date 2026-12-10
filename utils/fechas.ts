// Fecha de hoy en formato YYYY-MM-DD, en zona horaria de Colombia
export function hoyColombia(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(
    new Date()
  )
}

// Valida que sea una fecha real con formato YYYY-MM-DD
export function esFechaValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const d = new Date(`${valor}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valor
}

// Una tarjeta está vencida si su fecha ya pasó y no está completada
export function estaVencida(
  fechaVencimiento: string | null,
  completada = false
): boolean {
  return !!fechaVencimiento && !completada && fechaVencimiento < hoyColombia()
}