
export default function LoadingTablero() {
  return (
    <div className="animate-pulse space-y-6">
      {/* Cabecera del tablero */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <div className="h-3 w-32 rounded bg-slate-200" />
          <div className="h-7 w-64 max-w-full rounded bg-slate-200" />
        </div>

        <div className="flex gap-2">
          <div className="h-9 w-24 rounded-lg bg-slate-200" />
          <div className="h-9 w-24 rounded-lg bg-slate-200" />
        </div>
      </div>

      {/* Columnas Kanban */}
      <div className="flex items-start gap-4 overflow-hidden pb-6">
        {[1, 2, 3].map((columna) => (
          <section
            key={columna}
            className="w-76 shrink-0 space-y-4 rounded-2xl border border-slate-200 bg-slate-100/90 p-3.5"
          >
            {/* Cabecera de columna */}
            <div className="flex items-center justify-between">
              <div className="h-4 w-28 rounded bg-slate-300" />
              <div className="h-5 w-9 rounded-full bg-slate-300" />
            </div>

            {/* Tarjetas simuladas */}
            {[1, 2, 3].map((tarjeta) => (
              <div
                key={tarjeta}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5"
              >
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-1/2 rounded bg-slate-100" />
              </div>
            ))}

            {/* Botón simulado */}
            <div className="h-9 rounded-xl bg-slate-200" />
          </section>
        ))}
      </div>

      <p className="text-center text-sm text-slate-400">
        Cargando tablero...
      </p>
    </div>
  )
}
