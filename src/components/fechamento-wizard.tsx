"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  IconCheck,
  IconExport,
  IconTrendUp,
  IconWarning,
} from "@/components/icons"
import { ExportDataButtons } from "@/components/export-data-buttons"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { formatCurrency, formatDate, formatMonthLabel } from "@/lib/format"
import type { CsvCell } from "@/lib/csv"

export type ClosingOverdueItem = {
  id: string
  title: string
  value: number
  dueDate: string
  kind: "installment" | "recurring" | "planned" | "investment"
  href: string
  installmentId?: string
  recurringId?: string
  plannedId?: string
  investmentContributionId?: string
}

export type ClosingReminderItem = {
  id: string
  title: string
  value: number
  notes: string
  priority: "LOW" | "MEDIUM" | "HIGH"
}

export type ClosingPlannedItem = {
  id: string
  title: string
  value: number
  dueDate: string
  status: string
}

type ClosingSummary = {
  income: number
  paidExpenses: number
  openCommitments: number
  afterPaidOnly: number
  surplus: number
  pendingTotal: number
  openRecurring: number
  openDebts: number
  openPlanned: number
  openInvestments: number
}

type FechamentoWizardProps = {
  month: number
  year: number
  overdue: ClosingOverdueItem[]
  reminders: ClosingReminderItem[]
  plannedOpen: ClosingPlannedItem[]
  summary: ClosingSummary
  exportRows: CsvCell[][]
  reportData: import("@/lib/report-pdf").ReportPdfData
  periodFilter: ReactNode
}

type StepId = 1 | 2 | 3 | 4 | 5

const KIND_LABEL = {
  installment: "Parcela",
  recurring: "Conta fixa",
  planned: "Gasto previsto",
  investment: "Investimento",
} as const

const PRIORITY_LABEL = {
  HIGH: "Alta",
  MEDIUM: "Média",
  LOW: "Baixa",
} as const

const firstOpenStep = (
  overdueCount: number,
  reminderCount: number,
  plannedCount: number
): StepId => {
  if (overdueCount > 0) return 1
  if (reminderCount > 0) return 2
  if (plannedCount > 0) return 3
  return 4
}

const sumValues = (items: { value: number }[]) =>
  items.reduce((total, item) => total + item.value, 0)

const ClosingPayActions = ({
  title,
  href,
  installmentId,
  recurringId,
  plannedId,
  investmentContributionId,
}: {
  title: string
  href?: string
  installmentId?: string
  recurringId?: string
  plannedId?: string
  investmentContributionId?: string
}) => (
  <div className="flex flex-wrap items-center gap-2">
    {installmentId ? (
      <ProxyActionButton
        path={`/installment/${installmentId}`}
        method="PATCH"
        label="Pagar"
        loadingLabel="Pagando..."
        variant="primary"
        ariaLabel={`Pagar ${title}`}
      />
    ) : null}
    {recurringId ? (
      <ProxyActionButton
        path={`/recurring-payment/${recurringId}/pay`}
        method="POST"
        label="Pagar"
        loadingLabel="Pagando..."
        variant="primary"
        ariaLabel={`Pagar ${title}`}
      />
    ) : null}
    {plannedId ? (
      <ProxyActionButton
        path={`/planned-expense/${plannedId}/pay`}
        method="POST"
        label="Pagar"
        loadingLabel="Pagando..."
        variant="primary"
        ariaLabel={`Pagar ${title}`}
      />
    ) : null}
    {investmentContributionId ? (
      <ProxyActionButton
        path={`/investment/contribution/${investmentContributionId}`}
        method="PATCH"
        label="Aportar"
        loadingLabel="Aportando..."
        variant="primary"
        ariaLabel={`Pagar aporte de ${title}`}
      />
    ) : null}
    {href ? (
      <Link
        href={href}
        className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:hover:bg-slate-900/50"
      >
        Abrir
      </Link>
    ) : null}
  </div>
)

const EmptyStep = ({
  title,
  description,
}: {
  title: string
  description: string
}) => (
  <div className="flex flex-col items-center px-4 py-12 text-center">
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-success dark:bg-emerald-950/60">
      <IconCheck className="h-5 w-5" />
    </span>
    <p className="mt-3 font-semibold">{title}</p>
    <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
  </div>
)

export const FechamentoWizard = ({
  month,
  year,
  overdue,
  reminders,
  plannedOpen,
  summary,
  exportRows,
  reportData,
  periodFilter,
}: FechamentoWizardProps) => {
  const [step, setStep] = useState<StepId>(() =>
    firstOpenStep(overdue.length, reminders.length, plannedOpen.length)
  )
  const [surplusAck, setSurplusAck] = useState(false)
  const [exported, setExported] = useState(false)
  const previousComplete = useRef({ 1: false, 2: false, 3: false })

  const monthLabel = formatMonthLabel(month, year)
  const filename = `fechamento-${year}-${String(month).padStart(2, "0")}.csv`
  const overdueTotal = sumValues(overdue)
  const reminderTotal = sumValues(reminders)
  const plannedTotal = sumValues(plannedOpen)
  const completion = {
    1: overdue.length === 0,
    2: reminders.length === 0,
    3: plannedOpen.length === 0,
    4: surplusAck,
    5: exported,
  }
  const doneCount = Object.values(completion).filter(Boolean).length
  const isClosed = doneCount === 5
  const coverBase = Math.max(
    summary.income,
    summary.paidExpenses + summary.openCommitments,
    1
  )
  const paidShare = (summary.paidExpenses / coverBase) * 100
  const openShare = (summary.openCommitments / coverBase) * 100
  const restShare = Math.max(0, 100 - paidShare - openShare)
  const openRows = [
    { label: "Contas fixas", value: summary.openRecurring },
    { label: "Parcelas", value: summary.openDebts },
    { label: "Gastos previstos", value: summary.openPlanned },
    { label: "Aportes", value: summary.openInvestments },
  ].filter((row) => row.value > 0)

  const steps = [
    {
      id: 1 as const,
      title: "Atrasados",
      description: "Quite o que já passou do vencimento",
      hint: completion[1]
        ? "Nada vencido"
        : `${overdue.length} · ${formatCurrency(overdueTotal)}`,
    },
    {
      id: 2 as const,
      title: "Pra pagar",
      description: "Marque o que já saiu da conta",
      hint: completion[2]
        ? "Lista limpa"
        : `${reminders.length} · ${formatCurrency(reminderTotal)}`,
    },
    {
      id: 3 as const,
      title: "Previstos",
      description: "Confirme ou pague os gastos do mês",
      hint: completion[3]
        ? "Nenhum aberto"
        : `${plannedOpen.length} · ${formatCurrency(plannedTotal)}`,
    },
    {
      id: 4 as const,
      title: "Sobra",
      description: "Revise o resultado antes de arquivar",
      hint: formatCurrency(summary.surplus),
    },
    {
      id: 5 as const,
      title: "Arquivo",
      description: "Guarde o resumo em CSV ou PDF",
      hint: completion[5] ? "Exportado" : "CSV ou PDF",
    },
  ]

  const active = steps[step - 1]

  useEffect(() => {
    const current = {
      1: overdue.length === 0,
      2: reminders.length === 0,
      3: plannedOpen.length === 0,
    }
    const justFinished =
      (step === 1 || step === 2 || step === 3) &&
      current[step] &&
      !previousComplete.current[step]
    previousComplete.current = current
    if (justFinished) {
      const next = firstOpenStep(
        overdue.length,
        reminders.length,
        plannedOpen.length
      )
      setStep(next > step ? next : ((Math.min(5, step + 1) as StepId)))
    }
  }, [overdue.length, reminders.length, plannedOpen.length, step])

  const handleSelectStep = (next: StepId) => setStep(next)
  const handlePrev = () => setStep((current) => Math.max(1, current - 1) as StepId)
  const handleNext = () => setStep((current) => Math.min(5, current + 1) as StepId)
  const handleConfirmSurplus = () => {
    setSurplusAck(true)
    setStep(5)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground md:text-[1.75rem]">
            Fechamento de {monthLabel}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            {isClosed
              ? `O ritual de ${monthLabel} está completo.`
              : "Quite atrasados, marque o que saiu e arquive o mês."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">{periodFilter}</div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {doneCount} de {steps.length} passos
        </p>
        <div className="flex h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 sm:w-56">
          {steps.map((item) => (
            <span
              key={item.id}
              className={`h-full flex-1 ${
                completion[item.id]
                  ? "bg-accent"
                  : item.id === step
                    ? "bg-accent/35"
                    : "bg-transparent"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:items-start">
        <nav aria-label="Passos do fechamento">
          <ol className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin lg:flex-col lg:overflow-visible lg:pb-0">
            {steps.map((item) => {
              const done = completion[item.id]
              const isActive = step === item.id
              return (
                <li key={item.id} className="min-w-[9.5rem] lg:min-w-0">
                  <button
                    type="button"
                    onClick={() => handleSelectStep(item.id)}
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`${item.title}. ${item.hint}`}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                      isActive
                        ? "bg-accent-soft"
                        : "hover:bg-slate-50 dark:hover:bg-slate-900/40"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                        done
                          ? "bg-emerald-100 text-success dark:bg-emerald-950/70"
                          : isActive
                            ? "bg-accent text-white"
                            : "bg-slate-100 text-muted dark:bg-slate-800"
                      }`}
                    >
                      {done ? <IconCheck className="h-3.5 w-3.5" /> : item.id}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{item.title}</span>
                      <span
                        className={`mt-0.5 block truncate text-xs tabular-nums ${
                          item.id === 4 && summary.surplus < 0
                            ? "text-danger"
                            : "text-muted"
                        }`}
                      >
                        {item.hint}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <section className="panel overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-base font-semibold">{active.title}</h2>
            <p className="mt-1 text-sm text-muted">{active.description}</p>
          </div>

          <div key={step} className="fechamento-pane p-4 md:p-5">
            {step === 1 ? (
              overdue.length === 0 ? (
                <EmptyStep
                  title="Sem atrasados"
                  description="Nada venceu sem pagamento. Siga para a lista pra pagar."
                />
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted">
                    {overdue.length} {overdue.length === 1 ? "item" : "itens"} ·{" "}
                    {formatCurrency(overdueTotal)}
                  </p>
                  <ul className="space-y-2">
                    {overdue.map((item) => (
                      <li
                        key={item.id}
                        className="panel-soft flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium">{item.title}</p>
                            <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-medium text-danger dark:bg-red-950/40">
                              {KIND_LABEL[item.kind]}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-muted">
                            Venceu em {formatDate(item.dueDate)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-semibold tabular-nums">
                            {formatCurrency(item.value)}
                          </p>
                          <ClosingPayActions
                            title={item.title}
                            href={item.href}
                            installmentId={item.installmentId}
                            recurringId={item.recurringId}
                            plannedId={item.plannedId}
                            investmentContributionId={
                              item.investmentContributionId
                            }
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            ) : null}

            {step === 2 ? (
              reminders.length === 0 ? (
                <EmptyStep
                  title="Lista limpa"
                  description="Nenhum item aberto em Pra pagar."
                />
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-muted">
                      {reminders.length}{" "}
                      {reminders.length === 1 ? "item" : "itens"} ·{" "}
                      {formatCurrency(reminderTotal)}
                    </p>
                    <Link
                      href="/financeiro/pra-pagar"
                      className="text-sm font-medium text-accent hover:underline"
                    >
                      Abrir Pra pagar
                    </Link>
                  </div>
                  <ul className="space-y-2">
                    {reminders.map((item) => (
                      <li
                        key={item.id}
                        className="panel-soft flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium">{item.title}</p>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                item.priority === "HIGH"
                                  ? "bg-red-50 text-danger dark:bg-red-950/40"
                                  : item.priority === "MEDIUM"
                                    ? "bg-amber-50 text-warning dark:bg-amber-950/40"
                                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {PRIORITY_LABEL[item.priority]}
                            </span>
                          </div>
                          {item.notes ? (
                            <p className="mt-0.5 truncate text-sm text-muted">
                              {item.notes}
                            </p>
                          ) : null}
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-semibold tabular-nums">
                            {formatCurrency(item.value)}
                          </p>
                          <ProxyActionButton
                            path={`/payment-reminder/${item.id}/done`}
                            method="POST"
                            label="Feito"
                            loadingLabel="..."
                            variant="ghost"
                            ariaLabel={`Marcar ${item.title} como feito`}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            ) : null}

            {step === 3 ? (
              plannedOpen.length === 0 ? (
                <EmptyStep
                  title="Previstos em dia"
                  description="Nenhum gasto previsto aberto neste mês."
                />
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-muted">
                      {plannedOpen.length}{" "}
                      {plannedOpen.length === 1 ? "item" : "itens"} ·{" "}
                      {formatCurrency(plannedTotal)}
                    </p>
                    <Link
                      href="/financeiro/gastos-previstos"
                      className="text-sm font-medium text-accent hover:underline"
                    >
                      Gastos previstos
                    </Link>
                  </div>
                  <ul className="space-y-2">
                    {plannedOpen.map((item) => (
                      <li
                        key={item.id}
                        className="panel-soft flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{item.title}</p>
                          <p className="mt-0.5 text-sm text-muted">
                            Vence em {formatDate(item.dueDate)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-semibold tabular-nums">
                            {formatCurrency(item.value)}
                          </p>
                          <ClosingPayActions
                            title={item.title}
                            href="/financeiro/gastos-previstos"
                            plannedId={item.id}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            ) : null}

            {step === 4 ? (
              <div className="space-y-6">
                <div>
                  <p className="text-sm text-muted">Sobra prevista</p>
                  <p
                    className={`mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight tabular-nums ${
                      summary.surplus >= 0 ? "text-success" : "text-danger"
                    }`}
                  >
                    {formatCurrency(summary.surplus)}
                  </p>
                  <p className="mt-2 max-w-lg text-sm text-muted">
                    {summary.surplus >= 0
                      ? "Depois de pagar o que ainda está aberto, o mês fecha no azul."
                      : "Se pagar o que está em aberto, o mês fecha no vermelho."}
                  </p>
                </div>

                <div>
                  <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full shrink-0 bg-slate-400 dark:bg-slate-500"
                      style={{ width: `${paidShare}%` }}
                    />
                    <div
                      className="h-full shrink-0 bg-amber-400"
                      style={{ width: `${openShare}%` }}
                    />
                    <div
                      className="h-full shrink-0 bg-emerald-400"
                      style={{ width: `${restShare}%` }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                      Já pago
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      Em aberto
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Sobra
                    </span>
                  </div>
                </div>

                <dl className="divide-y divide-border">
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-sm text-muted">Receitas</dt>
                    <dd className="text-sm font-semibold tabular-nums">
                      {formatCurrency(summary.income)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-sm text-muted">Já saiu no extrato</dt>
                    <dd className="text-sm font-semibold tabular-nums">
                      −{formatCurrency(summary.paidExpenses)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-sm text-muted">Ainda em aberto</dt>
                    <dd className="text-sm font-semibold tabular-nums text-warning">
                      −{formatCurrency(summary.openCommitments)}
                    </dd>
                  </div>
                  {openRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 py-1.5 pl-4"
                    >
                      <dt className="text-xs text-muted">{row.label}</dt>
                      <dd className="text-xs tabular-nums text-muted">
                        {formatCurrency(row.value)}
                      </dd>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 py-3">
                    <dt className="text-sm font-semibold">Sobra prevista</dt>
                    <dd
                      className={`text-sm font-semibold tabular-nums ${
                        summary.surplus >= 0 ? "text-success" : "text-danger"
                      }`}
                    >
                      {formatCurrency(summary.surplus)}
                    </dd>
                  </div>
                </dl>

                <p className="text-xs text-muted">
                  Só o extrato, sem o aberto, daria{" "}
                  {formatCurrency(summary.afterPaidOnly)}.
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmSurplus}
                    className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                    aria-label="Confirmar revisão da sobra"
                  >
                    {surplusAck ? "Sobra revisada" : "Confirmar sobra"}
                  </button>
                  <Link
                    href={`/financeiro/relatorios?month=${month}&year=${year}`}
                    className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:hover:bg-slate-900/50"
                  >
                    Relatórios
                  </Link>
                </div>
              </div>
            ) : null}

            {step === 5 ? (
              <div className="space-y-5">
                {isClosed ? (
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-success dark:bg-emerald-950/60">
                      <IconCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold">Mês fechado</p>
                      <p className="mt-1 text-sm text-muted">
                        O resumo de {monthLabel} está arquivado.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                      {summary.surplus < 0 ? (
                        <IconWarning className="h-5 w-5" />
                      ) : (
                        <IconExport className="h-5 w-5" />
                      )}
                    </span>
                    <div>
                      <p className="font-semibold">Arquivar {monthLabel}</p>
                      <p className="mt-1 text-sm text-muted">
                        Exporte o resumo ou conclua sem arquivo — o extrato
                        continua em Relatórios.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900/40">
                  <IconTrendUp className="h-4 w-4 text-muted" />
                  <p className="text-sm">
                    Sobra prevista{" "}
                    <span
                      className={`font-semibold tabular-nums ${
                        summary.surplus >= 0 ? "text-success" : "text-danger"
                      }`}
                    >
                      {formatCurrency(summary.surplus)}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <ExportDataButtons
                    filename={filename}
                    title={`Fechamento — ${monthLabel}`}
                    subtitle="Receitas, já pago, em aberto e sobra prevista do mês"
                    headers={["Seção", "Item", "Valor", "Detalhe"]}
                    rows={exportRows}
                    reportData={reportData}
                    csvLabel="Resumo CSV"
                    pdfLabel="Resumo PDF"
                    onExported={() => setExported(true)}
                  />
                  <button
                    type="button"
                    onClick={() => setExported(true)}
                    className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:hover:bg-slate-900/50"
                    aria-label="Concluir fechamento sem exportar"
                  >
                    {exported ? "Concluído" : "Concluir sem exportar"}
                  </button>
                  <Link
                    href={`/financeiro/extrato?month=${month}&year=${year}`}
                    className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 dark:hover:bg-slate-900/50"
                  >
                    Extrato
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
            <button
              type="button"
              onClick={handlePrev}
              disabled={step === 1}
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-900/50"
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={step === 5}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Próximo
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
