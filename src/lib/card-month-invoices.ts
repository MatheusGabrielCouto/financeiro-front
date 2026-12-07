import { getCreditCardInvoice, getCreditCards } from "@/lib/finance-api"
import type { CreditCard, CreditCardInvoice } from "@/lib/types"

export type CardMonthState =
  | "preview" // mês ainda não importado: só o que já está comprometido
  | "open"
  | "partial"
  | "carried" // o que faltava passou para a fatura seguinte
  | "paid"
  | "history" // mês antigo sem a fatura seguinte: não dá para saber o que foi pago

export const CARD_STATE_LABEL: Record<CardMonthState, string> = {
  preview: "Prévia",
  open: "Em aberto",
  partial: "Paga em parte",
  carried: "Saldo passou adiante",
  paid: "Paga",
  history: "Histórico",
}

export type CardMonthTotals = {
  /** O que ainda falta pagar das faturas do mês */
  pending: number
  /** Pago mais o que falta; o saldo que passou adiante conta no outro mês */
  committed: number
}

export type CardMonthInvoice = {
  cardId: string
  cardName: string
  dueDate: Date
  pending: number
  paid: number
  total: number
  state: CardMonthState
  isOverdue: boolean
  items: CreditCardInvoice["installments"]
  href: string
}

const roundMoney = (value: number) => Math.round(value * 100) / 100

const sumByStatus = (
  invoice: CreditCardInvoice,
  status: "PAY" | "SCHEDULE"
) =>
  roundMoney(
    invoice.installments
      .filter((item) => item.status === status)
      .reduce((sum, item) => sum + item.value, 0)
  )

const resolveState = (
  invoice: CreditCardInvoice,
  pending: number
): CardMonthState => {
  const { imported } = invoice
  if (imported) {
    if (!imported.paidKnown) return "history"
    if (imported.remaining === 0) return "paid"
    if (!imported.isLatest) return "carried"
    return imported.paid > 0 ? "partial" : "open"
  }
  if (pending <= 0) return "paid"
  return invoice.usesImport ? "preview" : "open"
}

const toMonthInvoice = (
  card: CreditCard,
  invoice: CreditCardInvoice,
  month: number,
  year: number,
  today: Date
): CardMonthInvoice => {
  const lastDay = new Date(year, month, 0).getDate()
  const dueDate = invoice.imported
    ? new Date(invoice.imported.dueDate)
    : new Date(year, month - 1, Math.min(card.dueDay, lastDay))
  const pending = sumByStatus(invoice, "SCHEDULE")
  // Na fatura importada vale o que foi pago de fato, não o status das linhas:
  // com pagamento parcial o restante já conta no mês seguinte
  const paid = invoice.imported
    ? invoice.imported.paid
    : sumByStatus(invoice, "PAY")
  const state = resolveState(invoice, pending)

  return {
    cardId: card.id,
    cardName: card.name,
    dueDate,
    pending,
    paid,
    total: invoice.imported ? invoice.imported.total : invoice.total,
    state,
    isOverdue: state === "open" && dueDate < today,
    items: invoice.installments,
    href: `/financeiro/cartoes/${card.id}?month=${month}&year=${year}`,
  }
}

export const sumCardMonth = (
  invoices: CardMonthInvoice[]
): CardMonthTotals => ({
  pending: roundMoney(invoices.reduce((sum, item) => sum + item.pending, 0)),
  committed: roundMoney(
    invoices.reduce((sum, item) => sum + item.pending + item.paid, 0)
  ),
})

/** Fatura de cada cartão que tem algum lançamento no mês */
export const getCardMonthInvoices = async (
  month: number,
  year: number,
  today: Date
): Promise<CardMonthInvoice[]> => {
  const cards = await getCreditCards()
  const invoices = await Promise.all(
    cards.map(async (card) => {
      const invoice = await getCreditCardInvoice(card.id, month, year)
      if (invoice.installments.length === 0) return null
      return toMonthInvoice(card, invoice, month, year, today)
    })
  )

  return invoices.filter((item): item is CardMonthInvoice => item !== null)
}
