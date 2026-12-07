"use client"

import { useState } from "react"
import { formatCurrency, formatDate } from "@/lib/format"
import type { CreditCardInvoiceItem } from "@/lib/types"

type CardInvoiceLinesProps = {
  items: CreditCardInvoiceItem[]
  cardDigits: string | null
  /** Mostra se cada linha está paga (só faz sentido fora da fatura importada) */
  showStatus: boolean
}

type Kind = "installment" | "single" | "adjustment"

// Linhas que não são compras: saldo anterior, juros, tarifas, estornos
const ADJUSTMENT_TITLE = /^(iof|encargos|juros|cob |cred |ajuste|saldo )/i

const kindOf = (item: CreditCardInvoiceItem): Kind => {
  if (item.value < 0 || ADJUSTMENT_TITLE.test(item.debtTitle)) return "adjustment"
  return item.totalInstallments > 1 ? "installment" : "single"
}

const FILTERS: Array<{ id: Kind | "all"; label: string }> = [
  { id: "all", label: "Tudo" },
  { id: "single", label: "À vista" },
  { id: "installment", label: "Parceladas" },
  { id: "adjustment", label: "Juros e ajustes" },
]

const sum = (items: CreditCardInvoiceItem[]) =>
  items.reduce((total, item) => total + item.value, 0)

export const CardInvoiceLines = ({
  items,
  cardDigits,
  showStatus,
}: CardInvoiceLinesProps) => {
  const [filter, setFilter] = useState<Kind | "all">("all")

  const newestFirst = [...items].sort((a, b) =>
    b.purchaseDate.localeCompare(a.purchaseDate)
  )
  const groups = [
    {
      title: "Compras",
      items: newestFirst.filter((item) => kindOf(item) !== "adjustment"),
    },
    {
      title: "Saldo anterior, juros e ajustes",
      items: newestFirst.filter((item) => kindOf(item) === "adjustment"),
    },
  ]
  const visible = groups
    .map((group) => ({
      ...group,
      items:
        filter === "all"
          ? group.items
          : group.items.filter((item) => kindOf(item) === filter),
    }))
    .filter((group) => group.items.length > 0)

  const renderMeta = (item: CreditCardInvoiceItem) => {
    const digits = /final (\d{4})/.exec(item.debtDescription)?.[1]
    return [
      item.totalInstallments > 1
        ? `Parcela ${item.order} de ${item.totalInstallments}`
        : null,
      digits && digits !== cardDigits ? `cartão final ${digits}` : null,
    ]
      .filter(Boolean)
      .join(", ")
  }

  return (
    <div>
      <div
        className="flex flex-wrap gap-2 border-b border-border/70 px-4 py-3 sm:px-5"
        role="group"
        aria-label="Filtrar lançamentos"
      >
        {FILTERS.map((option) => {
          const count =
            option.id === "all"
              ? items.length
              : items.filter((item) => kindOf(item) === option.id).length
          const active = filter === option.id
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setFilter(option.id)}
              aria-pressed={active}
              disabled={count === 0}
              className={`min-h-9 rounded-lg px-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40 ${
                active
                  ? "bg-accent-soft text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {option.label} <span className="tabular-nums opacity-70">{count}</span>
            </button>
          )
        })}
      </div>

      {visible.map((group) => (
        <section key={group.title} aria-label={group.title}>
          <div className="flex justify-between gap-3 bg-background/60 px-4 py-2 text-sm font-medium text-muted sm:px-5">
            <h3>{group.title}</h3>
            <p className="tabular-nums">{formatCurrency(sum(group.items))}</p>
          </div>
          <ul className="divide-y divide-border/60">
            {group.items.map((item) => {
              const meta = renderMeta(item)
              return (
                <li key={item.id} className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
                  <span className="w-11 shrink-0 text-sm tabular-nums text-muted">
                    {formatDate(item.purchaseDate).slice(0, 5)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" title={item.debtTitle}>
                      {item.debtTitle}
                    </p>
                    {meta ? <p className="text-xs text-muted">{meta}</p> : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-semibold tabular-nums ${
                        item.value < 0 ? "text-success" : ""
                      }`}
                    >
                      {formatCurrency(item.value)}
                    </p>
                    {showStatus ? (
                      <p
                        className={`text-xs ${
                          item.status === "PAY" ? "text-success" : "text-muted"
                        }`}
                      >
                        {item.status === "PAY" ? "Paga" : "A pagar"}
                      </p>
                    ) : null}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
