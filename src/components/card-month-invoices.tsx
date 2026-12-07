import Link from "next/link"
import type {
  CardMonthInvoice,
  CardMonthState,
} from "@/lib/card-month-invoices"
import { formatCurrency, formatDate } from "@/lib/format"

const STATE_LABEL: Record<CardMonthState, string> = {
  preview: "Prévia",
  open: "Em aberto",
  partial: "Paga em parte",
  carried: "Saldo passou adiante",
  paid: "Paga",
  history: "Histórico",
}

const STATE_CLASS: Record<CardMonthState, string> = {
  preview: "bg-accent-soft text-foreground",
  open: "bg-warning/15 text-warning",
  partial: "bg-warning/15 text-warning",
  carried: "bg-accent-soft text-foreground",
  paid: "bg-success/15 text-success",
  history: "bg-accent-soft text-foreground",
}

export const CardMonthInvoices = ({
  invoices,
}: {
  invoices: CardMonthInvoice[]
}) => (
  <section className="overflow-hidden rounded-3xl border border-border/70 bg-surface shadow-sm shadow-slate-200/40">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 px-5 py-4 md:px-6">
      <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
        Faturas de cartão
      </h2>
      <Link
        href="/financeiro/cartoes"
        className="rounded-xl border border-border px-3 py-2 text-sm font-semibold transition hover:border-accent"
      >
        Ver cartões
      </Link>
    </div>

    <ul className="divide-y divide-border/70">
      {invoices.map((invoice) => (
        <li key={invoice.cardId} className="px-5 py-4 md:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold">{invoice.cardName}</p>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                    invoice.isOverdue
                      ? "bg-danger/15 text-danger"
                      : STATE_CLASS[invoice.state]
                  }`}
                >
                  {invoice.isOverdue ? "Atrasada" : STATE_LABEL[invoice.state]}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">
                Vence em {formatDate(invoice.dueDate)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-lg font-semibold tabular-nums">
                  {formatCurrency(invoice.total)}
                </p>
                {invoice.state === "partial" || invoice.state === "carried" ? (
                  <p className="text-xs text-muted">
                    Pago {formatCurrency(invoice.paid)}
                  </p>
                ) : null}
              </div>
              <Link
                href={invoice.href}
                className="rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
              >
                Abrir fatura
              </Link>
            </div>
          </div>

          {invoice.state === "preview" ? (
            <p className="mt-2 text-sm text-muted">
              Só o que já está comprometido. Compras novas entram quando você
              importar esta fatura, então o valor tende a subir.
            </p>
          ) : null}
          {invoice.state === "partial" ? (
            <p className="mt-2 text-sm text-muted">
              O que faltou já conta no mês seguinte, ainda sem juros.
            </p>
          ) : null}

          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-medium text-accent">
              Ver {invoice.items.length} lançamento(s)
            </summary>
            <ul className="mt-2 divide-y divide-border/60 text-sm">
              {invoice.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-1.5">
                  <span className="min-w-0 truncate">
                    {item.debtTitle}
                    {item.totalInstallments > 1 ? (
                      <span className="text-muted">
                        {" "}
                        ({item.order}/{item.totalInstallments})
                      </span>
                    ) : null}
                  </span>
                  <span className="tabular-nums">
                    {formatCurrency(item.value)}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        </li>
      ))}
    </ul>
  </section>
)
