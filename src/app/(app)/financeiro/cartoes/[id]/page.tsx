import Link from "next/link"
import { Suspense } from "react"
import { notFound, redirect } from "next/navigation"
import { CardActions } from "@/components/card-actions"
import { CardInvoiceLines } from "@/components/card-invoice-lines"
import { CardInvoicePayments } from "@/components/card-invoice-payments"
import { CardLimitMeter } from "@/components/card-limit-meter"
import { MonthYearFilter } from "@/components/month-year-filter"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { ApiError } from "@/lib/api-server"
import {
  formatCurrency,
  formatDate,
  formatMonthLabel,
  getCurrentMonthYear,
} from "@/lib/format"
import {
  getCreditCardInvoice,
  getCreditCardLimit,
  getCreditCards,
} from "@/lib/finance-api"
import type { CreditCardInvoice } from "@/lib/types"

type CartaoDetailPageProps = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ month?: string; year?: string }>
}

type Tone = "success" | "warning" | "neutral"

const toneClass: Record<Tone, string> = {
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  neutral: "bg-accent-soft text-foreground",
}

const describeInvoice = (
  invoice: CreditCardInvoice,
  pending: number
): { label: string; tone: Tone } | null => {
  const { imported } = invoice
  if (imported) {
    if (!imported.paidKnown) return { label: "Histórico", tone: "neutral" }
    if (imported.remaining === 0) return { label: "Quitada", tone: "success" }
    if (!imported.isLatest) {
      return { label: "Saldo passou para a fatura seguinte", tone: "neutral" }
    }
    return imported.paid > 0
      ? { label: "Paga em parte", tone: "warning" }
      : { label: "Sem pagamento registrado", tone: "warning" }
  }
  if (invoice.installments.length === 0) return null
  if (pending <= 0) return { label: "Paga", tone: "success" }
  return invoice.usesImport
    ? { label: "Prévia até você importar", tone: "neutral" }
    : { label: "Em aberto", tone: "warning" }
}

const CartaoDetailPage = async ({
  params,
  searchParams,
}: CartaoDetailPageProps) => {
  const { id } = await params
  const query = await searchParams
  const current = getCurrentMonthYear()
  const month = query.month ? Number(query.month) : current.month
  const year = query.year ? Number(query.year) : current.year

  if (
    !Number.isFinite(month) ||
    !Number.isFinite(year) ||
    month < 1 ||
    month > 12
  ) {
    redirect(`/financeiro/cartoes/${id}`)
  }

  try {
    const cards = await getCreditCards()
    const card = cards.find((item) => item.id === id)
    if (!card) notFound()

    const [limit, invoice] = await Promise.all([
      getCreditCardLimit(id),
      getCreditCardInvoice(id, month, year),
    ])

    const { imported } = invoice
    const pending = invoice.installments
      .filter((item) => item.status === "SCHEDULE")
      .reduce((sum, item) => sum + item.value, 0)
    const total = imported ? imported.total : invoice.total
    const status = describeInvoice(invoice, pending)
    const monthLabel = formatMonthLabel(month, year)
    const monthName = monthLabel.split(" ")[0].toLowerCase()
    const paidShare =
      imported && imported.total > 0
        ? Math.min(100, (imported.paid / imported.total) * 100)
        : 0

    return (
      <div className="space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <Link
              href="/financeiro/cartoes"
              className="text-sm text-muted transition hover:text-foreground"
            >
              ‹ Cartões
            </Link>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
              {card.name}
              {card.lastDigits ? (
                <span className="ml-3 text-lg font-normal tabular-nums text-muted">
                  final {card.lastDigits}
                </span>
              ) : null}
            </h1>
            <p className="mt-0.5 text-sm text-muted">
              Fecha dia {card.closingDay}, vence dia {card.dueDay}
            </p>
          </div>
          <Suspense fallback={<p className="text-sm text-muted">Carregando...</p>}>
            <MonthYearFilter
              month={month}
              year={year}
              basePath={`/financeiro/cartoes/${id}`}
            />
          </Suspense>
        </header>

        <section className="grid gap-6 rounded-3xl border border-border/70 bg-surface p-5 md:grid-cols-2 md:gap-10 md:p-7">
          <div className="flex flex-col">
            <h2 className="text-sm font-medium">Fatura de {monthLabel}</h2>
            <p className="mt-1 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
              {formatCurrency(total)}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              {status ? (
                <span className={`rounded-lg px-2.5 py-1 font-medium ${toneClass[status.tone]}`}>
                  {status.label}
                </span>
              ) : (
                <span className="text-muted">Nada lançado neste mês</span>
              )}
              {imported ? (
                <span className="text-muted">
                  Vencimento em {formatDate(imported.dueDate)}
                </span>
              ) : null}
            </div>

            {imported?.paidKnown ? (
              <div className="mt-auto pt-5">
                <div className="h-1.5 overflow-hidden rounded-full bg-border/60" aria-hidden="true">
                  <div className="h-full rounded-full bg-success" style={{ width: `${paidShare}%` }} />
                </div>
                <div className="mt-2 flex justify-between gap-3 text-sm tabular-nums">
                  <p>Pago {formatCurrency(imported.paid)}</p>
                  <p className="text-muted">
                    {imported.isLatest ? "Falta" : "Não pago"}{" "}
                    {formatCurrency(imported.remaining)}
                  </p>
                </div>
              </div>
            ) : null}

            {!invoice.usesImport && pending > 0 ? (
              <div className="mt-auto pt-5">
                <ProxyActionButton
                  path={`/credit-card/${id}/pay-invoice`}
                  method="POST"
                  body={{ month, year }}
                  label={`Pagar ${formatCurrency(pending)}`}
                  loadingLabel="Pagando..."
                  variant="primary"
                  confirmTitle="Pagar fatura"
                  confirmMessage={`Debitar ${formatCurrency(pending)} do saldo para quitar as parcelas de ${monthLabel}?`}
                  ariaLabel={`Pagar fatura de ${card.name}`}
                />
              </div>
            ) : null}
          </div>

          <div className="border-t border-border/70 pt-5 md:border-l md:border-t-0 md:pl-10 md:pt-0">
            <CardLimitMeter
              limit={limit.limit}
              used={limit.used}
              thisInvoice={pending}
              monthName={monthName}
            />
          </div>
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,24rem)]">
          <section className="order-2 overflow-hidden rounded-3xl border border-border/70 bg-surface lg:order-1">
            <h2 className="px-4 pt-4 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight sm:px-5">
              Lançamentos
            </h2>
            {invoice.installments.length === 0 ? (
              <p className="px-4 pb-8 pt-2 text-sm text-muted sm:px-5">
                Importe o PDF da fatura ou registre uma compra para ela aparecer
                aqui.
              </p>
            ) : (
              <CardInvoiceLines
                key={`${month}-${year}`}
                items={invoice.installments}
                cardDigits={card.lastDigits}
                showStatus={!imported}
              />
            )}
          </section>

          <aside className="order-1 space-y-5 lg:order-2">
            {imported ? (
              <CardInvoicePayments
                key={`${imported.id}-${imported.remaining}`}
                cardId={id}
                invoice={imported}
              />
            ) : null}

            <CardActions
              key={`${month}-${year}`}
              cardId={id}
              startWithImport={invoice.installments.length === 0}
            />
          </aside>
        </div>

        <footer className="flex justify-end">
          <ProxyActionButton
            path={`/credit-card/${id}`}
            method="DELETE"
            label="Excluir cartão"
            loadingLabel="Excluindo..."
            variant="danger"
            confirmTitle="Excluir cartão"
            confirmMessage={`Remover ${card.name}? Esta ação não pode ser desfeita.`}
            ariaLabel={`Excluir cartão ${card.name}`}
            redirectTo="/financeiro/cartoes"
          />
        </footer>
      </div>
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/api/auth/logout")
    }
    if (error instanceof ApiError && error.status === 404) {
      notFound()
    }
    throw error
  }
}

export default CartaoDetailPage
