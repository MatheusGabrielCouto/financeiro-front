import { formatCurrency } from "@/lib/format"

type CardLimitMeterProps = {
  limit: number
  used: number
  /** Quanto do limite usado é desta fatura */
  thisInvoice: number
  monthName: string
}

export const CardLimitMeter = ({
  limit,
  used,
  thisInvoice,
  monthName,
}: CardLimitMeterProps) => {
  const current = Math.max(0, Math.min(thisInvoice, used))
  const others = Math.max(0, used - current)
  const available = Math.max(0, limit - used)
  const over = Math.max(0, used - limit)
  // Acima do limite, a barra passa a representar o total usado
  const scale = Math.max(limit, used, 1)
  const width = (value: number) => `${(value / scale) * 100}%`

  const legend = [
    // Mês quitado ou sem lançamentos não ocupa o limite, então não entra na legenda
    ...(current > 0
      ? [{ label: `Fatura de ${monthName}`, value: current, swatch: "bg-accent" }]
      : []),
    { label: current > 0 ? "Outros meses" : "Em uso", value: others, swatch: "bg-accent/40" },
    { label: "Disponível", value: available, swatch: "border border-border" },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="text-sm font-medium">
          Limite de {formatCurrency(limit)}
        </h2>
        {over > 0 ? (
          <p className="text-sm font-semibold text-danger">
            {formatCurrency(over)} acima do limite
          </p>
        ) : (
          <p className="text-sm text-muted">
            {Math.round((used / scale) * 100)}% usado
          </p>
        )}
      </div>

      <div
        className="mt-3 flex h-4 gap-0.5 overflow-hidden rounded-full bg-border/60"
        aria-hidden="true"
      >
        <div className="bg-accent" style={{ width: width(current) }} />
        <div className="bg-accent/40" style={{ width: width(others) }} />
      </div>

      <dl className="mt-3 space-y-1.5 text-sm">
        {legend.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span
              className={`size-3 shrink-0 rounded-[4px] ${item.swatch}`}
              aria-hidden="true"
            />
            <dt className="text-muted">{item.label}</dt>
            <dd className="ml-auto font-medium tabular-nums">
              {formatCurrency(item.value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
