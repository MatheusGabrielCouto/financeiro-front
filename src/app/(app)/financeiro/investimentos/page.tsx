import Link from "next/link"
import { redirect } from "next/navigation"
import { IconPlus } from "@/components/icons"
import { ApiError } from "@/lib/api-server"
import { getInvestments } from "@/lib/finance-api"
import { formatCurrency, formatDate } from "@/lib/format"
import { monthlyToAnnualPercent } from "@/lib/investment-math"
import type { Investment } from "@/lib/types"

type InvestimentosPageProps = {
  searchParams: Promise<{ status?: string }>
}

const statusLabel: Record<Investment["status"], string> = {
  ACTIVE: "Ativo",
  PAUSED: "Pausado",
  COMPLETED: "Concluído",
}

const InvestimentosPage = async ({ searchParams }: InvestimentosPageProps) => {
  const params = await searchParams
  const status = params.status ?? "ativos"

  try {
    const investments = await getInvestments()
    const totalInvested = investments.reduce(
      (sum, item) => sum + item.currentAmount,
      0
    )
    const totalYield = investments.reduce((sum, item) => sum + item.totalYield, 0)
    const active = investments.filter((item) => item.status === "ACTIVE")
    const nextAportes = active.reduce((sum, item) => {
      return sum + (item.nextContribution?.plannedAmount ?? 0)
    }, 0)

    const filtered = investments.filter((item) => {
      if (status === "ativos") return item.status === "ACTIVE"
      if (status === "pausados") return item.status === "PAUSED"
      if (status === "concluidos") return item.status === "COMPLETED"
      return true
    })

    const filters = [
      { id: "ativos", label: "Ativos" },
      { id: "pausados", label: "Pausados" },
      { id: "concluidos", label: "Concluídos" },
      { id: "todos", label: "Todos" },
    ]

    const filterHref = (next: string) =>
      next === "ativos" ? "/financeiro/investimentos" : `/financeiro/investimentos?status=${next}`

    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-3xl border border-border/70 bg-surface shadow-sm shadow-slate-200/50">
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-6 text-white md:px-7 md:py-7">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-emerald-400/20 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-teal-300/10 blur-2xl" />

            <div className="relative flex flex-wrap items-start justify-between gap-5">
              <div className="max-w-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200/90">
                  Patrimônio investido
                </p>
                <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                  Investimentos
                </h1>
                <p className="mt-2 text-sm text-slate-300">
                  Defina o aporte, acompanhe o rendimento e pague todo mês como
                  uma parcela — o dinheiro sai do saldo e entra aqui.
                </p>
              </div>
              <Link
                href="/financeiro/investimentos/novo"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                <IconPlus className="h-4 w-4" />
                Novo investimento
              </Link>
            </div>

            <div className="relative mt-7 grid gap-3 sm:grid-cols-3">
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-sm text-slate-300">Saldo investido</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums">
                  {formatCurrency(totalInvested)}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-sm text-slate-300">Já rendeu</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums text-emerald-300">
                  {formatCurrency(totalYield)}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-sm text-slate-300">Próximos aportes</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums">
                  {formatCurrency(nextAportes)}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {active.length} ativo(s)
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border/80 bg-surface p-5 shadow-sm shadow-slate-200/40 md:p-6">
          <div className="flex flex-wrap gap-2">
            {filters.map((item) => (
              <Link
                key={item.id}
                href={filterHref(item.id)}
                scroll={false}
                className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  status === item.id
                    ? "bg-emerald-600 text-white"
                    : "border border-border hover:bg-background"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border px-4 py-14 text-center">
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
                Nenhum investimento aqui
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted">
                Crie um plano com valor mensal ou com uma meta. O app gera as
                parcelas e mostra quanto rende cada mês.
              </p>
              <Link
                href="/financeiro/investimentos/novo"
                className="mt-5 inline-flex rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
              >
                Criar o primeiro
              </Link>
            </div>
          ) : (
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {filtered.map((item) => {
                const next = item.nextContribution
                return (
                  <li key={item.id}>
                    <Link
                      href={`/financeiro/investimentos/${item.id}`}
                      className="interactive-lift block rounded-2xl border border-border/80 bg-background/50 p-4 transition hover:border-emerald-400/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold">{item.name}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {formatPercent(item.monthlyRate)} a.m. ·{" "}
                            {formatPercent(monthlyToAnnualPercent(item.monthlyRate))} a.a.
                          </p>
                        </div>
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                          {statusLabel[item.status]}
                        </span>
                      </div>
                      <p className="mt-4 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums">
                        {formatCurrency(item.currentAmount)}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        de {formatCurrency(item.projectedFinal)} projetados
                      </p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${Math.min(item.progress, 100)}%` }}
                        />
                      </div>
                      <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-muted">
                        <span>
                          {item.paidCount}/{item.months} aportes
                        </span>
                        {next ? (
                          <span>
                            Próximo {formatCurrency(next.plannedAmount)} em{" "}
                            {formatDate(next.dueDate)}
                          </span>
                        ) : (
                          <span>Sem aportes pendentes</span>
                        )}
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/api/auth/logout")
    }
    throw error
  }
}

const formatPercent = (value: number) =>
  `${value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`

export default InvestimentosPage
