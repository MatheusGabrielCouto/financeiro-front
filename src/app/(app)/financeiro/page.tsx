import Link from "next/link"
import { redirect } from "next/navigation"
import {
  IconCheck,
  IconInstallments,
  IconReports,
  IconTrendDown,
  IconTrendUp,
  IconWarning,
} from "@/components/icons"
import { BudgetSpotlight } from "@/components/budget-spotlight"
import { CreditCardVisual } from "@/components/credit-card-visual"
import { MonthCompareCard } from "@/components/month-compare-card"
import { PayInstallmentButton } from "@/components/pay-installment-button"
import { OverdueInterestHint } from "@/components/overdue-interest-hint"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { QuickTransactionLauncher } from "@/components/quick-transaction-launcher"
import { StatusBadge } from "@/components/status-badge"
import { ApiError } from "@/lib/api-server"
import {
  getStoredUser,
  isOnboardingDone,
} from "@/lib/auth-cookies"
import {
  formatCurrency,
  formatDate,
  formatMonthLabel,
  getCurrentMonthYear,
} from "@/lib/format"
import {
  getAmount,
  getBudgets,
  getCategories,
  getCreditCardLimit,
  getCreditCards,
  getDetails,
  getEmergencyReserve,
  getFuturePurchaseProjections,
  getPlannedDebtWorkbook,
  getRecurringIncomes,
} from "@/lib/finance-api"
import {
  getCardMonthInvoices,
  sumCardMonth,
} from "@/lib/card-month-invoices"
import { buildCreditCardInvoiceAlerts } from "@/lib/credit-card-alerts"
import { findNavItem } from "@/lib/nav-registry"
import { getPriorityNotificationCount } from "@/lib/notification-count"

type UpcomingItem = {
  id: string
  entityId: string
  title: string
  value: number
  dueDate: Date
  kind: "installment" | "recurring" | "planned" | "investment" | "card"
  /** Fatura de cartão: paga-se pela tela dela */
  href?: string
  isOverdue?: boolean
  status: "PAY" | "SCHEDULE"
  interestRate?: number
  interestRateType?: "MONTHLY" | "DAILY"
}

const loadFinanceHubData = async () => {
  const { month, year } = getCurrentMonthYear()

  const onboardingDone = await isOnboardingDone()
  if (!onboardingDone) {
    const incomes = await getRecurringIncomes()
    if (incomes.length === 0) {
      redirect("/onboarding")
    }
    redirect("/api/onboarding/complete?from=/financeiro")
  }

  const prevMonth = month === 1 ? 12 : month - 1
  const prevYear = month === 1 ? year - 1 : year
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)

  const [
    amount,
    details,
    previousDetails,
    user,
    projections,
    reserve,
    plannedWorkbook,
    categories,
    attentionCount,
    budgets,
    creditCards,
    cardInvoices,
    previousCardInvoices,
  ] = await Promise.all([
    getAmount(),
    getDetails(month, year),
    getDetails(prevMonth, prevYear).catch(() => null),
    getStoredUser(),
    getFuturePurchaseProjections().catch(() => []),
    getEmergencyReserve(6).catch(() => null),
    getPlannedDebtWorkbook(year).catch(() => null),
    getCategories().catch(() => []),
    getPriorityNotificationCount(),
    getBudgets(month, year).catch(() => []),
    getCreditCards().catch(() => []),
    getCardMonthInvoices(month, year, startOfToday).catch(() => []),
    getCardMonthInvoices(prevMonth, prevYear, startOfToday).catch(() => []),
  ])

  // A API de detalhes não inclui o cartão; ele é somado aqui
  const cardTotals = sumCardMonth(cardInvoices)
  const previousCardTotals = sumCardMonth(previousCardInvoices)
  const pendingCardInvoices = cardInvoices.filter((item) => item.pending > 0)

  const creditCardSummaries = await Promise.all(
    creditCards.slice(0, 4).map(async (card) => {
      const limit = await getCreditCardLimit(card.id).catch(() => null)
      return { card, limit }
    })
  )
  const creditUsed = creditCardSummaries.reduce(
    (sum, item) => sum + (item.limit?.used ?? 0),
    0
  )
  const creditLimit = creditCardSummaries.reduce(
    (sum, item) => sum + (item.limit?.limit ?? item.card.limit),
    0
  )
  const cardInvoiceAlerts = await buildCreditCardInvoiceAlerts({
    month,
    year,
  })
  const cardInvoicesTotal = cardInvoiceAlerts.reduce(
    (sum, item) => sum + item.pendingTotal,
    0
  )
  const invoiceByCardId = new Map(
    cardInvoiceAlerts.map((item) => [item.cardId, item.pendingTotal])
  )

  const recurringBreakdown = details.recurringPaymentsBreakdown ?? []
  const plannedBreakdown = details.plannedExpensesBreakdown ?? []
  const investmentBreakdown = details.investmentContributionsBreakdown ?? []
  const paidInstallments = details.debtsBreakdown.filter(
    (item) => item.status === "PAY"
  )
  const pendingInstallments = details.debtsBreakdown.filter(
    (item) => item.status === "SCHEDULE"
  )
  const paidRecurring = recurringBreakdown.filter((item) => item.paidThisMonth)
  const pendingRecurring = recurringBreakdown.filter(
    (item) => !item.paidThisMonth
  )
  const paidPlanned = plannedBreakdown.filter((item) => item.status === "PAID")
  const pendingPlanned = plannedBreakdown.filter(
    (item) => item.status === "SCHEDULED"
  )
  const paidInvestments = investmentBreakdown.filter(
    (item) => item.status === "PAY"
  )
  const pendingInvestments = investmentBreakdown.filter(
    (item) => item.status === "SCHEDULE"
  )

  const paidInstallmentsTotal = paidInstallments.reduce(
    (sum, item) => sum + item.value,
    0
  )
  const pendingInstallmentsTotal = pendingInstallments.reduce(
    (sum, item) => sum + item.value,
    0
  )
  const paidRecurringTotal = paidRecurring.reduce(
    (sum, item) => sum + item.value,
    0
  )
  const pendingRecurringTotal = pendingRecurring.reduce(
    (sum, item) => sum + item.value,
    0
  )
  const paidPlannedTotal = paidPlanned.reduce(
    (sum, item) => sum + item.value,
    0
  )
  const pendingPlannedTotal = pendingPlanned.reduce(
    (sum, item) => sum + item.value,
    0
  )
  const paidInvestmentsTotal = paidInvestments.reduce(
    (sum, item) => sum + item.value,
    0
  )
  const pendingInvestmentsTotal = pendingInvestments.reduce(
    (sum, item) => sum + item.value,
    0
  )

  const paidCommitments =
    paidInstallmentsTotal +
    paidRecurringTotal +
    paidPlannedTotal +
    paidInvestmentsTotal +
    (cardTotals.committed - cardTotals.pending)
  const scheduledTotal =
    pendingInstallmentsTotal +
    pendingRecurringTotal +
    pendingPlannedTotal +
    pendingInvestmentsTotal +
    cardTotals.pending
  const commitmentTotal =
    details.summary.debts +
    details.summary.recurringPayments +
    (details.summary.plannedExpensesOpen ?? 0) +
    (details.summary.investmentAportes ?? 0) +
    cardTotals.committed
  const monthIncome =
    details.summary.totalIncome ??
    details.summary.recurringIncome + (details.summary.outrasEntradas ?? 0)
  const monthOutflow = details.summary.totalExpenses
  const otherExpenses =
    details.summary.otherExpenses ??
    Math.max(0, monthOutflow - paidCommitments)
  const monthSurplus =
    (details.summary.balanceAfterExpenses ?? details.summary.netExpected) -
    cardTotals.pending
  const hasCommitments = commitmentTotal > 0 || scheduledTotal > 0
  const progress = hasCommitments
    ? Math.round((paidCommitments / Math.max(commitmentTotal, 1)) * 100)
    : monthIncome > 0
      ? Math.min(100, Math.round((monthOutflow / monthIncome) * 100))
      : monthOutflow > 0
        ? 100
        : 0
  const pendingCount =
    pendingInstallments.length +
    pendingRecurring.length +
    pendingPlanned.length +
    pendingInvestments.length +
    pendingCardInvoices.length

  const upcomingItems: UpcomingItem[] = [
    ...pendingInstallments.map((item) => ({
      id: `installment-${item.id}`,
      entityId: item.id,
      title: item.debtTitle,
      value: item.value,
      dueDate: new Date(item.date),
      kind: "installment" as const,
      status: "SCHEDULE" as const,
      interestRate: item.interestRate,
      interestRateType: item.interestRateType,
    })),
    ...pendingRecurring.map((item) => {
      const safeDay = Math.min(
        item.dayOfMonth,
        new Date(year, month, 0).getDate()
      )
      return {
        id: `recurring-${item.id}`,
        entityId: item.id,
        title: item.title,
        value: item.value,
        dueDate: new Date(year, month - 1, safeDay),
        kind: "recurring" as const,
        status: "SCHEDULE" as const,
      }
    }),
    ...pendingPlanned.map((item) => ({
      id: `planned-${item.id}`,
      entityId: item.id,
      title: item.title,
      value: item.value,
      dueDate: new Date(item.dueDate),
      kind: "planned" as const,
      status: "SCHEDULE" as const,
    })),
    ...pendingInvestments.map((item) => ({
      id: `investment-${item.id}`,
      entityId: item.id,
      title: item.title,
      value: item.value,
      dueDate: new Date(item.dueDate),
      kind: "investment" as const,
      status: "SCHEDULE" as const,
    })),
    ...pendingCardInvoices.map((item) => ({
      id: `card-${item.cardId}`,
      entityId: item.cardId,
      title: `Fatura ${item.cardName}`,
      value: item.pending,
      dueDate: item.dueDate,
      kind: "card" as const,
      status: "SCHEDULE" as const,
      href: item.href,
      isOverdue: item.isOverdue,
    })),
  ].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())

  // Prévia de fatura ainda não importada não conta como atraso
  const overdueCount = upcomingItems.filter((item) =>
    item.kind === "card"
      ? item.isOverdue
      : item.dueDate.getTime() < startOfToday.getTime()
  ).length

  const firstName = user?.name?.split(" ")[0] ?? "olá"
  const monthLabel = formatMonthLabel(month, year)
  const netPositive = monthSurplus >= 0
  const balanceCoversPending = amount.amount >= scheduledTotal

  const flowRows = [
    {
      label: "Receitas fixas",
      value: details.summary.recurringIncome,
      tone: "income" as const,
    },
    {
      label: "Outras entradas",
      value: details.summary.outrasEntradas ?? 0,
      tone: "income" as const,
    },
    {
      label: "Contas fixas",
      value: details.summary.recurringPayments,
      tone: "expense" as const,
    },
    {
      label: "Parcelas do mês",
      value: details.summary.debts,
      tone: "expense" as const,
    },
    {
      label: "Gastos previstos",
      value: details.summary.plannedExpensesOpen ?? 0,
      tone: "expense" as const,
    },
    {
      label: "Aportes",
      value: details.summary.investmentAportes ?? 0,
      tone: "expense" as const,
    },
    {
      // O que já foi pago da fatura está nos lançamentos do extrato
      label: "Cartão (em aberto)",
      value: cardTotals.pending,
      tone: "expense" as const,
    },
    {
      label: "Lançamentos (extrato)",
      value: otherExpenses,
      tone: "expense" as const,
    },
  ].filter((row) => row.value > 0)
  const flowMax = Math.max(
    ...flowRows.map((row) => row.value),
    Math.abs(monthSurplus),
    1
  )

  const totalSaved = projections.reduce((sum, item) => sum + item.valueAdded, 0)
  const totalGoals = projections.reduce((sum, item) => sum + item.value, 0)
  const goalsProgress =
    totalGoals > 0 ? Math.min(100, Math.round((totalSaved / totalGoals) * 100)) : 0
  const topGoals = [...projections]
    .sort((a, b) => {
      const progressA = a.value > 0 ? a.valueAdded / a.value : 0
      const progressB = b.value > 0 ? b.valueAdded / b.value : 0
      return progressB - progressA
    })
    .slice(0, 3)

  const plannedLines = plannedWorkbook?.lines ?? []
  const plannedPreview = plannedLines.slice(0, 4)
  const plannedMonthTotal =
    plannedWorkbook?.monthTotals?.[month - 1] ?? 0
  const plannedSurplus = plannedWorkbook?.surplus?.[month - 1] ?? null

  return {
    month,
    year,
    prevMonth,
    prevYear,
    amount,
    details,
    previousDetails,
    cardTotals,
    previousCardTotals,
    projections,
    reserve,
    categories,
    attentionCount,
    budgets,
    creditCards,
    creditCardSummaries,
    creditUsed,
    creditLimit,
    cardInvoicesTotal,
    invoiceByCardId,
    paidCommitments,
    scheduledTotal,
    monthIncome,
    monthOutflow,
    monthSurplus,
    hasCommitments,
    progress,
    pendingCount,
    overdueCount,
    upcomingItems,
    firstName,
    monthLabel,
    netPositive,
    balanceCoversPending,
    flowRows,
    flowMax,
    totalSaved,
    totalGoals,
    goalsProgress,
    topGoals,
    plannedLines,
    plannedPreview,
    plannedMonthTotal,
    plannedSurplus,
    investmentTotal: details.summary.investmentTotal ?? 0,
  }
}

const FinanceiroPage = async () => {
  let finance: Awaited<ReturnType<typeof loadFinanceHubData>>
  try {
    finance = await loadFinanceHubData()
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login")
    }
    throw error
  }

  const {
    month,
    year,
    prevMonth,
    prevYear,
    amount,
    details,
    previousDetails,
    cardTotals,
    previousCardTotals,
    projections,
    reserve,
    categories,
    attentionCount,
    budgets,
    creditCards,
    creditCardSummaries,
    creditUsed,
    creditLimit,
    cardInvoicesTotal,
    invoiceByCardId,
    paidCommitments,
    scheduledTotal,
    monthIncome,
    monthOutflow,
    monthSurplus,
    hasCommitments,
    progress,
    pendingCount,
    overdueCount,
    upcomingItems,
    firstName,
    monthLabel,
    netPositive,
    balanceCoversPending,
    flowRows,
    flowMax,
    totalSaved,
    totalGoals,
    goalsProgress,
    topGoals,
    plannedLines,
    plannedPreview,
    plannedMonthTotal,
    plannedSurplus,
    investmentTotal,
  } = finance

  return (
      <div className="space-y-6">
        <section
          className="dashboard-enter overflow-hidden rounded-3xl border border-border/70 bg-surface shadow-[0_14px_38px_rgba(17,24,39,0.08)] dark:shadow-[0_18px_42px_rgba(2,6,23,0.46)]"
          style={{ animationDelay: "0ms" }}
        >
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950 px-5 py-6 text-white md:px-7 md:py-7">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-violet-400/20 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-cyan-300/10 blur-2xl" />

            <div className="relative flex flex-wrap items-start justify-between gap-5">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-200/90">
                  {monthLabel}
                </p>
                <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                  Olá, {firstName}
                </h1>
                <p className="mt-2 text-sm text-slate-300">
                  Panorama do mês, com pagamento rápido e foco no que ainda falta.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <QuickTransactionLauncher
                  categories={categories}
                  variant="hero"
                />
                <Link
                  href="/financeiro/parcelas"
                  className="interactive-lift inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
                >
                  <IconInstallments className="h-4 w-4" />
                  Pagar parcelas
                </Link>
              </div>
            </div>

            <div className="relative mt-7 grid gap-4 md:grid-cols-[1.2fr_1fr]">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p className="text-sm text-slate-300">Saldo disponível</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight md:text-5xl">
                  {formatCurrency(amount.amount)}
                </p>
                {investmentTotal > 0 ? (
                  <p className="mt-2 text-sm text-emerald-300">
                    Patrimônio {formatCurrency(amount.amount + investmentTotal)}
                    <span className="text-slate-400">
                      {" "}
                      · {formatCurrency(investmentTotal)} investido
                    </span>
                  </p>
                ) : null}
                <p
                  className={`mt-3 text-sm font-medium ${
                    scheduledTotal === 0
                      ? monthOutflow > 0
                        ? "text-slate-300"
                        : "text-emerald-300"
                      : balanceCoversPending
                        ? "text-emerald-300"
                        : "text-amber-300"
                  }`}
                >
                  {scheduledTotal === 0
                    ? monthOutflow > 0
                      ? `${formatCurrency(monthOutflow)} saíram no extrato este mês`
                      : "Nenhuma pendência neste mês"
                    : balanceCoversPending
                      ? "Seu saldo cobre as pendências do mês"
                      : `Faltam ${formatCurrency(scheduledTotal - amount.amount)} para cobrir as pendências`}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-slate-300">
                    {hasCommitments ? "Progresso do mês" : "Fluxo do mês"}
                  </p>
                  <span className="text-sm font-semibold text-violet-200">
                    {progress}%
                  </span>
                </div>
                <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-slate-400">
                      {hasCommitments ? "Já pago" : "Saídas"}
                    </p>
                    <p className="mt-0.5 font-semibold text-emerald-300">
                      {formatCurrency(
                        hasCommitments ? paidCommitments : monthOutflow
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">
                      {hasCommitments ? "Ainda falta" : "Entradas"}
                    </p>
                    <p className="mt-0.5 font-semibold text-amber-300">
                      {formatCurrency(
                        hasCommitments ? scheduledTotal : monthIncome
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {attentionCount > 0 ? (
          <section
            className="dashboard-enter rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-900/40 dark:bg-amber-950/30 md:p-5"
            style={{ animationDelay: "60ms" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-warning">
                  {attentionCount === 1
                    ? "1 item pedindo atenção"
                    : `${attentionCount} itens pedindo atenção`}
                </p>
                <p className="mt-1 text-sm text-muted">
                  Vencimentos, lista pra pagar e alertas de fluxo numa só inbox.
                </p>
              </div>
              <Link
                href="/financeiro/notificacoes"
                className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
                aria-label="Ver inbox de atenção"
              >
                Ver atenção
              </Link>
            </div>
          </section>
        ) : null}

        <section
          className="dashboard-enter grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Indicadores do mês"
          style={{ animationDelay: "100ms" }}
        >
          {[
            {
              label: "A pagar",
              value: formatCurrency(scheduledTotal),
              hint: `${pendingCount} compromisso(s)`,
              className:
                "border-amber-200/70 bg-amber-50/50 dark:border-amber-900/40 dark:bg-amber-950/30",
              valueClass: "text-warning",
              icon: IconInstallments,
              iconClass: "bg-amber-100 text-warning dark:bg-amber-900/40",
            },
            {
              label: "Saídas do mês",
              value: formatCurrency(monthOutflow),
              hint: "Lançamentos no extrato",
              className:
                "border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/30",
              valueClass: "text-success",
              icon: IconTrendDown,
              iconClass: "bg-emerald-100 text-success dark:bg-emerald-900/40",
            },
            {
              label: "Entradas do mês",
              value: formatCurrency(monthIncome),
              hint: "Fixas + outras entradas",
              className: "border-border/80 bg-surface",
              valueClass: "text-foreground",
              icon: IconTrendUp,
              iconClass:
                "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
            },
            {
              label: "Sobra do mês",
              value: formatCurrency(monthSurplus),
              hint: netPositive ? "Mês sob controle" : "Atenção ao fluxo",
              className: netPositive
                ? "border-violet-200/70 bg-violet-50/40 dark:border-violet-900/40 dark:bg-violet-950/30"
                : "border-red-200/70 bg-red-50/40 dark:border-red-900/40 dark:bg-red-950/30",
              valueClass: netPositive ? "text-accent" : "text-danger",
              icon: netPositive ? IconCheck : IconWarning,
              iconClass: netPositive
                ? "bg-violet-100 text-accent dark:bg-violet-900/40"
                : "bg-red-100 text-danger dark:bg-red-900/40",
            },
          ].map((card) => (
            <article
              key={card.label}
              className={`interactive-lift rounded-2xl border p-4 shadow-sm shadow-slate-200/30 md:p-5 ${card.className}`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-muted">{card.label}</p>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${card.iconClass}`}
                >
                  <card.icon className="h-4 w-4" />
                </span>
              </div>
              <p
                className={`mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight ${card.valueClass}`}
              >
                {card.value}
              </p>
              <p className="mt-1.5 text-xs text-muted">{card.hint}</p>
            </article>
          ))}
        </section>

        {previousDetails ? (
          <MonthCompareCard
            current={details}
            previous={previousDetails}
            currentMonth={month}
            currentYear={year}
            previousMonth={prevMonth}
            previousYear={prevYear}
            variant="home"
            currentCards={cardTotals}
            previousCards={previousCardTotals}
          />
        ) : null}

        {creditCards.length > 0 ? (
          <section
            className="dashboard-enter rounded-3xl border border-border/70 bg-surface p-5 shadow-[0_12px_34px_rgba(17,24,39,0.08)] dark:shadow-[0_16px_38px_rgba(2,6,23,0.46)] md:p-6"
            style={{ animationDelay: "140ms" }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                  Cartões
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {formatCurrency(creditUsed)} usados de{" "}
                  {formatCurrency(creditLimit)} em limite
                  {cardInvoicesTotal > 0
                    ? ` · ${formatCurrency(cardInvoicesTotal)} em faturas abertas`
                    : ""}
                </p>
              </div>
              <Link
                href="/financeiro/cartoes"
                className="interactive-lift rounded-lg border border-border px-3 py-1.5 text-sm font-semibold transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
              >
                Ver cartões
              </Link>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {creditCardSummaries.map(({ card, limit }) => {
                const pct =
                  limit && limit.limit > 0
                    ? Math.min(
                        100,
                        Math.round((limit.used / limit.limit) * 100)
                      )
                    : 0
                const invoicePending = invoiceByCardId.get(card.id) ?? 0
                return (
                  <Link
                    key={card.id}
                    href={`/financeiro/cartoes/${card.id}`}
                    aria-label={`Abrir cartão ${card.name}`}
                    tabIndex={0}
                    className="block w-full outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    <CreditCardVisual
                      name={card.name}
                      brand={card.brand}
                      lastDigits={card.lastDigits}
                      closingDay={card.closingDay}
                      dueDay={card.dueDay}
                      available={limit?.available ?? null}
                      usedPct={pct}
                      pendingInvoice={invoicePending}
                      size="sm"
                      className="max-w-none"
                      interactive
                    />
                  </Link>
                )
              })}
            </div>
          </section>
        ) : null}

        <section
          className="dashboard-enter grid gap-4 lg:grid-cols-2 xl:grid-cols-4"
          style={{ animationDelay: "180ms" }}
        >
          <article className="panel interactive-lift p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Caixinhas</h2>
                <p className="mt-1 text-sm text-muted">
                  Progresso das caixinhas e reserva
                </p>
              </div>
              <Link
                href="/financeiro/caixinhas"
                className="interactive-lift rounded-lg border border-border px-3 py-1.5 text-sm font-semibold transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
              >
                Ver todas
              </Link>
            </div>

            {projections.length === 0 ? (
              <div className="mt-4 rounded-xl bg-slate-50 px-4 py-6 text-center dark:bg-slate-900/50">
                <p className="text-sm font-medium">Nenhuma caixinha ainda</p>
                <Link
                  href="/financeiro/caixinhas"
                  className="mt-2 inline-flex text-sm font-semibold text-accent hover:underline"
                >
                  Criar caixinha
                </Link>
              </div>
            ) : (
              <>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">
                      {formatCurrency(totalSaved)} de {formatCurrency(totalGoals)}
                    </span>
                    <span className="font-semibold text-accent">{goalsProgress}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${goalsProgress}%` }}
                    />
                  </div>
                </div>
                <ul className="mt-4 space-y-2">
                  {topGoals.map((goal) => {
                    const pct =
                      goal.value > 0
                        ? Math.min(
                            100,
                            Math.round((goal.valueAdded / goal.value) * 100)
                          )
                        : 0
                    return (
                      <li
                        key={goal.id}
                        className="panel-soft rounded-xl px-3 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <span className="truncate font-medium">{goal.name}</span>
                          <span className="shrink-0 text-xs text-muted">{pct}%</span>
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}

            {reserve ? (
              <p className="mt-4 text-xs text-muted">
                Reserva: {formatCurrency(reserve.currentReserve)} ·{" "}
                {reserve.progressPercent.toFixed(0)}% da meta de emergência
              </p>
            ) : null}
          </article>

          <BudgetSpotlight budgets={budgets} />

          <article className="rounded-2xl border border-amber-200/70 bg-amber-50/30 p-5 shadow-[0_10px_28px_rgba(251,191,36,0.18)] dark:border-amber-900/40 dark:bg-amber-950/20 lg:col-span-2 xl:col-span-1">
            <div>
              <h2 className="text-base font-semibold">Planejamento</h2>
              <p className="mt-1 text-sm text-muted">
                Planilha de dívidas futuras do mês
              </p>
            </div>

            {plannedLines.length > 0 ? (
              <>
                <p className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-accent">
                  {formatCurrency(plannedMonthTotal)}
                </p>
                <p className="mt-1 text-sm text-muted">
                  Planejado em {formatMonthLabel(month, year)} ·{" "}
                  {plannedLines.length} linha(s)
                </p>
                {plannedSurplus != null ? (
                  <p
                    className={`mt-1 text-sm font-medium ${
                      plannedSurplus >= 0 ? "text-success" : "text-danger"
                    }`}
                  >
                    Sobra: {formatCurrency(plannedSurplus)}
                  </p>
                ) : null}
                <ul className="mt-4 space-y-2">
                  {plannedPreview.map((item) => {
                    const monthValue = item.months[month - 1]?.value ?? 0
                    return (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-white/70 px-3 py-2 text-sm dark:bg-slate-900/50"
                      >
                        <span className="truncate font-medium">{item.title}</span>
                        <span className="shrink-0 tabular-nums text-muted">
                          {monthValue > 0 ? formatCurrency(monthValue) : "—"}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              </>
            ) : (
              <div className="mt-4 rounded-xl bg-white/70 px-4 py-6 text-center dark:bg-slate-900/50">
                <p className="text-sm font-medium">Nada planejado neste ano</p>
                <p className="mt-1 text-xs text-muted">
                  Abra a grade anual e preencha como no Excel.
                </p>
              </div>
            )}

            <Link
              href={`/financeiro/planejamento?year=${year}`}
              className="mt-4 inline-flex rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              Abrir planilha
            </Link>
          </article>

        </section>

        <section
          className="dashboard-enter grid gap-4 xl:grid-cols-[1.45fr_0.9fr]"
          style={{ animationDelay: "220ms" }}
        >
            <div className="panel">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">Próximas a pagar</h2>
                <p className="text-sm text-muted">
                  Pague na hora ou abra a agenda completa
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/financeiro/recorrentes"
                  className="rounded-lg border border-border px-3 py-1.5 text-sm font-semibold transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
                >
                  Contas fixas
                </Link>
                <Link
                  href="/financeiro/parcelas"
                  className="rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
                >
                  Ver todas
                </Link>
              </div>
            </div>

            <div className="p-3 md:p-4">
              {upcomingItems.length === 0 ? (
                <div className="rounded-xl bg-emerald-50 px-4 py-10 text-center dark:bg-emerald-950/40">
                  <p className="font-semibold text-success">Tudo em dia neste mês</p>
                  <p className="mt-1 text-sm text-muted">
                    Não há parcelas, faturas, contas fixas nem gastos previstos
                    pendentes para {monthLabel}.
                  </p>
                  <Link
                    href="/financeiro/gastos-previstos"
                    className="mt-4 inline-flex text-sm font-medium text-accent hover:underline"
                  >
                    Ver gastos previstos
                  </Link>
                </div>
              ) : (
                <ul className="space-y-2">
                  {upcomingItems.slice(0, 8).map((item) => (
                    <li
                      key={item.id}
                      className="panel-soft flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate font-medium">{item.title}</p>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                              item.kind === "recurring"
                                ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                : item.kind === "planned"
                                  ? "bg-amber-50 text-warning dark:bg-amber-950/40"
                                  : item.kind === "investment"
                                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                                    : "bg-violet-50 text-accent dark:bg-violet-950/40"
                            }`}
                          >
                            {item.kind === "recurring"
                              ? "Conta fixa"
                              : item.kind === "planned"
                                ? "Gasto previsto"
                                : item.kind === "investment"
                                  ? "Investimento"
                                  : item.kind === "card"
                                    ? "Cartão"
                                    : "Parcela"}
                          </span>
                          {item.kind === "installment" ? (
                            <OverdueInterestHint
                              value={item.value}
                              dueDate={item.dueDate}
                              interestRate={item.interestRate}
                              interestRateType={item.interestRateType}
                              status={item.status}
                            />
                          ) : null}
                        </div>
                        <p className="mt-0.5 text-sm text-muted">
                          Vence em {formatDate(item.dueDate)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge status={item.status} />
                        <p className="font-semibold tabular-nums">
                          {formatCurrency(item.value)}
                        </p>
                        {item.href ? (
                          <Link
                            href={item.href}
                            className="rounded-xl bg-accent px-3 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
                            aria-label={`Abrir ${item.title}`}
                          >
                            Abrir
                          </Link>
                        ) : item.kind === "installment" ? (
                          <PayInstallmentButton
                            installmentId={item.entityId}
                            debtTitle={item.title}
                          />
                        ) : item.kind === "planned" ? (
                          <ProxyActionButton
                            path={`/planned-expense/${item.entityId}/pay`}
                            method="POST"
                            label="Pagar"
                            loadingLabel="Pagando..."
                            variant="primary"
                            ariaLabel={`Pagar gasto previsto ${item.title}`}
                          />
                        ) : item.kind === "investment" ? (
                          <ProxyActionButton
                            path={`/investment/contribution/${item.entityId}`}
                            method="PATCH"
                            label="Aportar"
                            loadingLabel="Aportando..."
                            variant="primary"
                            ariaLabel={`Pagar aporte de ${item.title}`}
                          />
                        ) : (
                          <ProxyActionButton
                            path={`/recurring-payment/${item.entityId}/pay`}
                            method="POST"
                            label="Pagar"
                            loadingLabel="Pagando..."
                            variant="primary"
                            ariaLabel={`Pagar conta fixa ${item.title}`}
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {upcomingItems.length > 8 ? (
                <p className="mt-3 text-center text-sm text-muted">
                  + {upcomingItems.length - 8} pendência(s) na agenda
                </p>
              ) : null}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="panel p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Fechamento</h2>
                  <p className="mt-1 text-sm text-muted">
                    {overdueCount > 0
                      ? `${overdueCount} atrasado${overdueCount === 1 ? "" : "s"} para quitar`
                      : pendingCount > 0
                        ? `${pendingCount} compromisso${pendingCount === 1 ? "" : "s"} em aberto`
                        : "Compromissos em dia — arquive o mês"}
                  </p>
                </div>
                <Link
                  href={`/financeiro/fechamento?month=${month}&year=${year}`}
                  className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  aria-label={`Abrir fechamento de ${monthLabel}`}
                >
                  {overdueCount > 0 || pendingCount > 0 ? "Continuar" : "Fechar"}
                </Link>
              </div>

              <ul className="mt-4 space-y-2.5">
                <li className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted">Atrasados</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      overdueCount > 0 ? "text-danger" : "text-success"
                    }`}
                  >
                    {overdueCount}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted">A pagar</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      pendingCount > 0 ? "text-warning" : "text-success"
                    }`}
                  >
                    {pendingCount}
                  </span>
                </li>
                <li className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-muted">Sobra prevista</span>
                  <span
                    className={`font-semibold tabular-nums ${
                      netPositive ? "text-success" : "text-danger"
                    }`}
                  >
                    {formatCurrency(monthSurplus)}
                  </span>
                </li>
              </ul>
            </div>

            <div className="panel p-5">
              <h2 className="text-base font-semibold">Fluxo do mês</h2>
              <p className="mt-1 text-sm text-muted">
                Como chegamos na sobra com os lançamentos
              </p>

              <p
                className={`mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight ${
                  netPositive ? "text-success" : "text-danger"
                }`}
              >
                {formatCurrency(monthSurplus)}
              </p>

              <div className="mt-5 space-y-3">
                {flowRows.map((row) => (
                  <div key={row.label}>
                    <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                      <span className="text-muted">{row.label}</span>
                      <span className="font-medium">
                        {row.tone === "income" ? "+" : "−"}
                        {formatCurrency(row.value)}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full ${
                          row.tone === "income" ? "bg-emerald-400" : "bg-slate-400"
                        }`}
                        style={{
                          width: `${Math.max((row.value / flowMax) * 100, row.value ? 4 : 0)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel p-5">
              <h2 className="text-base font-semibold">Ações rápidas</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {[
                  { href: "/financeiro/fechamento", hint: "Ritual do mês" },
                  { href: `/financeiro/planejamento?year=${year}`, hint: "Dívidas futuras" },
                  { href: "/financeiro/planejador", hint: "Estratégia de quitação" },
                  { href: "/financeiro/caixinhas", hint: "Metas e reserva" },
                  { href: "/financeiro/investimentos", hint: "Aportes e rendimento" },
                  { href: "/financeiro/simulador", hint: "Teste um parcelamento" },
                  { href: "/financeiro/insights", hint: "Score e alertas" },
                  { href: "/financeiro/extrato", hint: "Lançamentos do mês" },
                  { href: "/pessoal/cadernos", hint: "Anotações e resumos" },
                  { href: "/financeiro/notificacoes", hint: "Vencimentos próximos" },
                ].map((action) => {
                  const navItem = findNavItem(action.href.split("?")[0])
                  const Icon = navItem?.icon ?? IconReports
                  return (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="interactive-lift group flex items-center gap-3 rounded-xl border border-border/80 bg-background/50 px-3 py-3 transition hover:border-accent/30 hover:bg-accent-soft/40"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-accent group-hover:text-white dark:bg-slate-800 dark:text-slate-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">
                          {navItem?.label ?? action.href}
                        </span>
                        <span className="block text-xs text-muted">
                          {action.hint}
                        </span>
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </aside>
        </section>
      </div>
  )
}

export default FinanceiroPage
