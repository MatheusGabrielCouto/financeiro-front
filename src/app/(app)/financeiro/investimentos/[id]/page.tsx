import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  EditInvestmentRateForm,
  InvestmentStatusActions,
  WithdrawInvestmentForm,
} from "@/components/investment-forms"
import { InvestmentTrajectory } from "@/components/investment-trajectory"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { ApiError } from "@/lib/api-server"
import { getInvestment } from "@/lib/finance-api"
import { formatCurrency, formatDate } from "@/lib/format"
import { monthlyToAnnualPercent } from "@/lib/investment-math"
import type { Investment } from "@/lib/types"

type InvestmentDetailPageProps = {
  params: Promise<{ id: string }>
}

const statusLabel: Record<Investment["status"], string> = {
  ACTIVE: "Ativo",
  PAUSED: "Pausado",
  COMPLETED: "Concluído",
}

const formatPercent = (value: number) =>
  `${value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`

const InvestmentDetailPage = async ({ params }: InvestmentDetailPageProps) => {
  const { id } = await params

  try {
    const investment = await getInvestment(id)
    if (!investment) notFound()

    const next = investment.nextContribution

    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-3xl border border-border/70 bg-surface shadow-sm shadow-slate-200/50">
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-6 text-white md:px-7 md:py-7">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-emerald-400/20 blur-3xl" />
            <Link
              href="/financeiro/investimentos"
              className="relative text-sm font-medium text-emerald-200 hover:underline"
            >
              ← Todos os investimentos
            </Link>
            <div className="relative mt-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/90">
                  {statusLabel[investment.status]}
                </p>
                <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
                  {investment.name}
                </h1>
                <p className="mt-1 text-sm text-slate-300">
                  {formatPercent(investment.monthlyRate)} a.m. ·{" "}
                  {formatPercent(monthlyToAnnualPercent(investment.monthlyRate))} a.a.
                </p>
              </div>
              <p className="font-[family-name:var(--font-display)] text-4xl font-semibold tabular-nums">
                {formatCurrency(investment.currentAmount)}
              </p>
            </div>

            <div className="relative mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-slate-300">Aportado</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {formatCurrency(investment.totalContributed)}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-slate-300">Rendido</p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-emerald-300">
                  {formatCurrency(investment.totalYield)}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-slate-300">Projeção final</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {formatCurrency(investment.projectedFinal)}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-slate-300">Progresso</p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {investment.progress}%
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-300"
                    style={{ width: `${Math.min(investment.progress, 100)}%` }}
                  />
                </div>
              </article>
            </div>
          </div>
        </section>

        {next && investment.status === "ACTIVE" ? (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
            <div>
              <p className="text-sm font-semibold">Próximo aporte</p>
              <p className="mt-1 text-sm text-muted">
                {formatCurrency(next.plannedAmount)} em {formatDate(next.dueDate)}
                {next.id ? ` · parcela ${investment.paidCount + 1}/${investment.months}` : ""}
              </p>
            </div>
            {next.id ? (
              <ProxyActionButton
                path={`/investment/contribution/${next.id}`}
                method="PATCH"
                label="Pagar aporte"
                loadingLabel="Aportando..."
                variant="primary"
                ariaLabel={`Pagar aporte de ${investment.name}`}
              />
            ) : null}
          </section>
        ) : null}

        <InvestmentTrajectory investment={investment} />

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border/80 bg-surface p-5">
            <EditInvestmentRateForm investment={investment} />
          </div>
          <div className="rounded-2xl border border-border/80 bg-surface p-5">
            <WithdrawInvestmentForm investment={investment} />
          </div>
          <div className="rounded-2xl border border-border/80 bg-surface p-5">
            <p className="mb-3 text-sm font-medium">Ações</p>
            <InvestmentStatusActions investment={investment} />
          </div>
        </section>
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

export default InvestmentDetailPage
