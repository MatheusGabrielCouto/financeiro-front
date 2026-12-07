import type { CardMonthTotals } from "@/lib/card-month-invoices"
import type { MonthDetails } from "@/lib/types"

export type MonthFlowBreakdown = {
  income: number
  paidExpenses: number
  openCommitments: number
  openRecurring: number
  openDebts: number
  openPlanned: number
  openInvestments: number
  openCards: number
  afterPaidOnly: number
  surplus: number
  structuralSurplus: number
}

export const pickIncome = (summary: MonthDetails["summary"]) =>
  summary.totalIncome ??
  summary.recurringIncome + (summary.outrasEntradas ?? 0)

export const pickSurplus = (summary: MonthDetails["summary"]) =>
  summary.balanceAfterExpenses ?? summary.netExpected

/** `cards` entra só onde a tela soma o cartão: a API de detalhes não o inclui */
export const buildMonthFlowBreakdown = (
  details: MonthDetails,
  cards: CardMonthTotals = { pending: 0, committed: 0 }
): MonthFlowBreakdown => {
  const income = pickIncome(details.summary)
  const paidExpenses = details.summary.totalExpenses

  const openRecurring = (details.recurringPaymentsBreakdown ?? [])
    .filter((item) => !item.paidThisMonth)
    .reduce((sum, item) => sum + item.value, 0)

  const openDebts = (details.debtsBreakdown ?? [])
    .filter((item) => item.status !== "PAY")
    .reduce((sum, item) => sum + item.value, 0)

  const openPlanned = (details.plannedExpensesBreakdown ?? [])
    .filter((item) => item.status === "SCHEDULED")
    .reduce((sum, item) => sum + item.value, 0)

  const openInvestments = (details.investmentContributionsBreakdown ?? [])
    .filter((item) => item.status === "SCHEDULE")
    .reduce((sum, item) => sum + item.value, 0)

  const openCards = cards.pending
  const openCommitments =
    openRecurring + openDebts + openPlanned + openInvestments + openCards

  return {
    income,
    paidExpenses,
    openCommitments,
    openRecurring,
    openDebts,
    openPlanned,
    openInvestments,
    openCards,
    afterPaidOnly: income - paidExpenses,
    surplus: pickSurplus(details.summary) - openCards,
    structuralSurplus:
      (details.summary.netStructural ?? details.summary.netExpected) -
      cards.committed,
  }
}
