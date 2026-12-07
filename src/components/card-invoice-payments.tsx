"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { CurrencyInput } from "@/components/currency-input"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { formatCurrency, formatDate } from "@/lib/format"
import type { ImportedCardInvoice } from "@/lib/types"

type CardInvoicePaymentsProps = {
  cardId: string
  invoice: ImportedCardInvoice
}

const today = () => {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// Faixas em que o Sicredi parcela o restante em vez de só jogar para o mês seguinte
const bankPlanWarning = (invoice: ImportedCardInvoice, value: number) => {
  const total = Math.round((invoice.paid + value) * 100) / 100
  if (value <= 0 || total >= invoice.total) return null
  if (invoice.installmentOffers.includes(total)) {
    return "Esse é o valor exato de uma oferta de parcelamento: o Sicredi vai parcelar o restante."
  }
  if (
    invoice.financingMin !== null &&
    invoice.financingMax !== null &&
    total >= invoice.financingMin &&
    total <= invoice.financingMax
  ) {
    return `Pagando entre ${formatCurrency(invoice.financingMin)} e ${formatCurrency(invoice.financingMax)}, a fatura informa que o restante é parcelado em 12x.`
  }
  return null
}

export const CardInvoicePayments = ({
  cardId,
  invoice,
}: CardInvoicePaymentsProps) => {
  const router = useRouter()
  const [value, setValue] = useState(invoice.remaining)
  const [paidAt, setPaidAt] = useState(today)
  const [debitBalance, setDebitBalance] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const warning = bankPlanWarning(invoice, value)
  const path = `/credit-card/${cardId}/invoice/${invoice.id}/payment`

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (value <= 0 || value > invoice.remaining) {
      setError(`Informe um valor até ${formatCurrency(invoice.remaining)}`)
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/proxy${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value, paidAt, debitBalance }),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        setError(
          typeof payload.message === "string"
            ? payload.message
            : "Não foi possível registrar o pagamento"
        )
        return
      }
      setValue(Math.max(0, Math.round((invoice.remaining - value) * 100) / 100))
      router.refresh()
    } catch {
      setError("Erro de conexão")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="space-y-4 overflow-hidden rounded-3xl border border-border/70 bg-surface p-5 shadow-sm shadow-slate-200/40">
      <div className="border-b border-border/70 pb-4">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
          Pagamento da fatura
        </h3>
        <p className="mt-0.5 text-sm text-muted">
          {!invoice.isLatest
            ? "Fatura de um mês anterior."
            : invoice.paid > 0 && invoice.remaining > 0
              ? "O restante foi para o mês seguinte, ainda sem juros. Eles entram quando você importar a próxima fatura."
              : "Pagou só uma parte? O restante vai para o mês seguinte."}
        </p>
      </div>

      {invoice.payments.length > 0 ? (
        <ul className="space-y-2 text-sm">
          {invoice.payments.map((payment) => (
            <li key={payment.id} className="flex items-center justify-between gap-3">
              <span>
                {formatDate(payment.paidAt)} · {formatCurrency(payment.value)}
                <span className="text-muted">
                  {payment.debitedBalance ? " · saiu do saldo" : " · sem mexer no saldo"}
                </span>
              </span>
              {invoice.isLatest ? (
                <ProxyActionButton
                  path={`${path}/${payment.id}`}
                  method="DELETE"
                  label="Desfazer"
                  variant="danger"
                  confirmTitle="Desfazer pagamento"
                  confirmMessage={
                    payment.debitedBalance
                      ? `${formatCurrency(payment.value)} voltam para o saldo.`
                      : "O pagamento será removido da fatura."
                  }
                  ariaLabel="Desfazer pagamento"
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {!invoice.isLatest ? (
        <p className="text-sm text-muted">
          {!invoice.paidKnown
            ? "Importe a fatura do mês seguinte para ver quanto desta foi pago."
            : invoice.paidFromNextInvoice
              ? `A fatura seguinte mostra ${formatCurrency(invoice.paid)} pagos desta${
                  invoice.remaining > 0
                    ? `; os ${formatCurrency(invoice.remaining)} restantes passaram para ela.`
                    : "."
                }`
              : "Há uma fatura mais recente importada; o que faltava desta passou para ela."}
        </p>
      ) : invoice.remaining > 0 ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Quanto você pagou</span>
              <CurrencyInput
                value={value}
                onValueChange={setValue}
                ariaLabel="Valor pago"
                required
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Data</span>
              <input
                type="date"
                value={paidAt}
                max={today()}
                onChange={(event) => setPaidAt(event.target.value)}
                required
                aria-label="Data do pagamento"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
              />
            </label>
          </div>

          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={debitBalance}
              onChange={(event) => setDebitBalance(event.target.checked)}
              className="mt-0.5"
            />
            <span>
              Descontar do saldo e lançar no extrato
              <span className="block text-muted">
                Desmarque se o saldo do app já considera esse pagamento.
              </span>
            </span>
          </label>

          {warning ? (
            <p className="rounded-2xl border border-amber-300 px-4 py-3 text-sm" role="alert">
              {warning} O sistema só vai mostrar o parcelamento certo quando você
              importar a próxima fatura.
            </p>
          ) : null}

          {error ? (
            <p className="text-sm text-danger" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
          >
            {isLoading ? "Registrando..." : "Registrar pagamento"}
          </button>
        </form>
      ) : (
        <p className="text-sm font-medium">Fatura quitada.</p>
      )}
    </section>
  )
}
