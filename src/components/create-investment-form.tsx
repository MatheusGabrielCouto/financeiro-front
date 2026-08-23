"use client"

import { useRouter } from "next/navigation"
import { FormEvent, useMemo, useState } from "react"
import { CurrencyInput } from "@/components/currency-input"
import { formatCurrency } from "@/lib/format"
import {
  RATE_PRESETS,
  annualToMonthlyPercent,
  buildTrajectory,
  defaultStartPeriod,
  MAX_INVESTMENT_MONTHS,
  monthlyAmountToReachTarget,
  monthlyToAnnualPercent,
  monthsToReachTarget,
  summarizeTrajectory,
} from "@/lib/investment-math"
import type { InvestmentPlanMode } from "@/lib/types"

type Mode = InvestmentPlanMode
type RateUnit = "monthly" | "annual"

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none ring-accent focus:ring-2"

const formatPercent = (value: number) =>
  `${value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`

type PreviewResult =
  | {
      monthlyAmount: number
      months: number
      trajectory: ReturnType<typeof buildTrajectory>
      summary: ReturnType<typeof summarizeTrajectory>
    }
  | { error: string }

export const CreateInvestmentForm = () => {
  const router = useRouter()
  const [mode, setMode] = useState<Mode>("MONTHLY_TERM")
  const [name, setName] = useState("")
  const [monthlyAmount, setMonthlyAmount] = useState(0)
  const [years, setYears] = useState("10")
  const [targetAmount, setTargetAmount] = useState(0)
  const [presetId, setPresetId] = useState(RATE_PRESETS[0].id)
  const [customRate, setCustomRate] = useState("0,50")
  const [rateUnit, setRateUnit] = useState<RateUnit>("monthly")
  const [dayOfMonth, setDayOfMonth] = useState("10")
  const [initialAmount, setInitialAmount] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const monthlyRate = useMemo(() => {
    const preset = RATE_PRESETS.find((item) => item.id === presetId)
    if (preset) return preset.monthlyRate
    const parsed = Number(customRate.replace(",", ".")) || 0
    if (rateUnit === "annual") return annualToMonthlyPercent(parsed)
    return parsed
  }, [presetId, customRate, rateUnit])

  const yearsNumber = Number(years) || 0
  const monthsFromYears = Math.round(yearsNumber * 12)
  const day = Math.min(Math.max(1, Number(dayOfMonth) || 10), 31)
  const start = defaultStartPeriod(day)

  const preview = useMemo((): PreviewResult | null => {
    if (monthlyRate < 0) return null

    if (mode === "MONTHLY_TERM") {
      if (monthlyAmount <= 0 || monthsFromYears < 1) return null
      if (monthsFromYears > MAX_INVESTMENT_MONTHS) {
        return { error: "O prazo máximo é de 50 anos" }
      }
      const trajectory = buildTrajectory({
        monthlyAmount,
        months: monthsFromYears,
        monthlyRatePercent: monthlyRate,
        initialAmount,
        startYear: start.year,
        startMonth: start.month,
        dayOfMonth: day,
      })
      return {
        monthlyAmount,
        months: monthsFromYears,
        trajectory,
        summary: summarizeTrajectory(trajectory, initialAmount),
      }
    }

    if (mode === "TARGET_MONTHLY") {
      if (monthlyAmount <= 0 || targetAmount <= 0) return null
      const months = monthsToReachTarget({
        targetAmount,
        monthlyAmount,
        monthlyRatePercent: monthlyRate,
        initialAmount,
      })
      if (months === 0) {
        return { error: "O valor inicial já cobre a meta" }
      }
      if (months > MAX_INVESTMENT_MONTHS) {
        return {
          error:
            "Com esse aporte e essa taxa a meta passa de 50 anos. Aumente o valor mensal ou a taxa.",
        }
      }
      const trajectory = buildTrajectory({
        monthlyAmount,
        months,
        monthlyRatePercent: monthlyRate,
        initialAmount,
        startYear: start.year,
        startMonth: start.month,
        dayOfMonth: day,
      })
      return {
        monthlyAmount,
        months,
        trajectory,
        summary: summarizeTrajectory(trajectory, initialAmount),
      }
    }

    if (targetAmount <= 0 || monthsFromYears < 1) return null
    if (monthsFromYears > MAX_INVESTMENT_MONTHS) {
      return { error: "O prazo máximo é de 50 anos" }
    }
    const needed = monthlyAmountToReachTarget({
      targetAmount,
      months: monthsFromYears,
      monthlyRatePercent: monthlyRate,
      initialAmount,
    })
    if (needed <= 0) {
      return { error: "O valor inicial já cobre a meta neste prazo" }
    }
    const trajectory = buildTrajectory({
      monthlyAmount: needed,
      months: monthsFromYears,
      monthlyRatePercent: monthlyRate,
      initialAmount,
      startYear: start.year,
      startMonth: start.month,
      dayOfMonth: day,
    })
    return {
      monthlyAmount: needed,
      months: monthsFromYears,
      trajectory,
      summary: summarizeTrajectory(trajectory, initialAmount),
    }
  }, [
    mode,
    monthlyAmount,
    monthsFromYears,
    targetAmount,
    monthlyRate,
    initialAmount,
    start.year,
    start.month,
    day,
  ])

  const modes: Array<{ id: Mode; label: string; hint: string }> = [
    {
      id: "MONTHLY_TERM",
      label: "Investir todo mês",
      hint: "Valor mensal + anos",
    },
    {
      id: "TARGET_MONTHLY",
      label: "Chegar num valor",
      hint: "Meta + quanto junta/mês",
    },
    {
      id: "TARGET_TERM",
      label: "Quanto por mês?",
      hint: "Meta + em quantos anos",
    },
  ]

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError("Dê um nome para o investimento")
      return
    }
    if (!preview || "error" in preview) {
      setError(
        preview && "error" in preview
          ? preview.error
          : "Preencha os campos para ver a prévia"
      )
      return
    }

    setIsLoading(true)
    try {
      const body = {
        name: name.trim(),
        planMode: mode,
        monthlyAmount: preview.monthlyAmount,
        months: preview.months,
        targetAmount:
          mode === "MONTHLY_TERM"
            ? preview.summary.finalBalance
            : targetAmount || null,
        monthlyRate,
        initialAmount,
        dayOfMonth: day,
      }
      const response = await fetch("/api/proxy/investment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(
          typeof data.message === "string"
            ? data.message
            : "Não foi possível criar o investimento"
        )
        return
      }
      const created = await response.json()
      router.push(`/financeiro/investimentos/${created.id}`)
      router.refresh()
    } catch {
      setError("Erro de conexão ao salvar")
    } finally {
      setIsLoading(false)
    }
  }

  const previewRows =
    preview && "trajectory" in preview ? preview.trajectory : []
  const chartMax = Math.max(
    ...previewRows.map((row) => row.balance),
    1
  )

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-5 rounded-2xl border border-border/80 bg-surface p-5 shadow-sm shadow-slate-200/40 md:p-6">
        <fieldset>
          <legend className="text-sm font-medium">Como você quer planejar?</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {modes.map((item) => {
              const selected = mode === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3 py-3 text-left transition ${
                    selected
                      ? "border-emerald-400 bg-emerald-50 ring-1 ring-emerald-400/40 dark:bg-emerald-950/30"
                      : "border-border hover:bg-background"
                  }`}
                >
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span className="mt-0.5 block text-xs text-muted">{item.hint}</span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Nome</span>
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Poupança, CDB, viagem..."
            className={inputClass}
            aria-label="Nome do investimento"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          {mode !== "TARGET_TERM" ? (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Aporte por mês</span>
              <CurrencyInput
                required
                value={monthlyAmount}
                onValueChange={setMonthlyAmount}
                ariaLabel="Valor do aporte mensal"
              />
            </label>
          ) : null}

          {mode !== "MONTHLY_TERM" ? (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Quero ter no final</span>
              <CurrencyInput
                required
                value={targetAmount}
                onValueChange={setTargetAmount}
                ariaLabel="Valor da meta"
              />
            </label>
          ) : null}

          {mode !== "TARGET_MONTHLY" ? (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Por quantos anos</span>
              <input
                required
                type="number"
                min={1}
                max={50}
                step={0.5}
                value={years}
                onChange={(event) => setYears(event.target.value)}
                className={inputClass}
                aria-label="Quantidade de anos"
              />
            </label>
          ) : null}

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Dia do aporte</span>
            <input
              required
              type="number"
              min={1}
              max={31}
              value={dayOfMonth}
              onChange={(event) => setDayOfMonth(event.target.value)}
              className={inputClass}
              aria-label="Dia do mês do aporte"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Já tenho investido</span>
            <CurrencyInput
              value={initialAmount}
              onValueChange={setInitialAmount}
              ariaLabel="Valor já investido"
            />
          </label>
        </div>

        <fieldset>
          <legend className="text-sm font-medium">Taxa de rendimento</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {RATE_PRESETS.map((preset) => {
              const selected = presetId === preset.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setPresetId(preset.id)}
                  aria-pressed={selected}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${
                    selected
                      ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                      : "border-border hover:bg-background"
                  }`}
                >
                  {preset.label}
                  <span className="ml-1 text-xs text-muted">
                    {formatPercent(preset.monthlyRate)} a.m.
                  </span>
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => setPresetId("custom")}
              aria-pressed={presetId === "custom"}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${
                presetId === "custom"
                  ? "border-emerald-500 bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                  : "border-border hover:bg-background"
              }`}
            >
              Personalizado
            </button>
          </div>
          {presetId === "custom" ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Taxa</span>
                <input
                  value={customRate}
                  onChange={(event) => setCustomRate(event.target.value)}
                  className={inputClass}
                  aria-label="Taxa personalizada"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Unidade</span>
                <select
                  value={rateUnit}
                  onChange={(event) =>
                    setRateUnit(event.target.value as RateUnit)
                  }
                  className={inputClass}
                  aria-label="Unidade da taxa"
                >
                  <option value="monthly">% ao mês</option>
                  <option value="annual">% ao ano</option>
                </select>
              </label>
            </div>
          ) : null}
          <p className="mt-2 text-xs text-muted">
            Usando {formatPercent(monthlyRate)} ao mês
            {monthlyRate > 0
              ? ` (${formatPercent(monthlyToAnnualPercent(monthlyRate))} ao ano)`
              : ""}
            .
          </p>
        </fieldset>

        {error ? (
          <p
            className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger dark:bg-red-950/40"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            aria-label="Criar investimento"
          >
            {isLoading ? "Criando..." : "Criar investimento"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/financeiro/investimentos")}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium hover:bg-background"
            aria-label="Cancelar e voltar"
          >
            Cancelar
          </button>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-5 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300">
            Prévia
          </p>
          {preview && "error" in preview ? (
            <p className="mt-3 text-sm text-danger">{preview.error}</p>
          ) : preview && "summary" in preview ? (
            <>
              <p className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tabular-nums">
                {formatCurrency(preview.summary.finalBalance)}
              </p>
              <p className="mt-1 text-sm text-muted">
                em {preview.months} meses
                {preview.months >= 12
                  ? ` (${(preview.months / 12).toLocaleString("pt-BR", {
                      maximumFractionDigits: 1,
                    })} anos)`
                  : ""}
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Aporte mensal</dt>
                  <dd className="font-medium tabular-nums">
                    {formatCurrency(preview.monthlyAmount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Total aportado</dt>
                  <dd className="font-medium tabular-nums">
                    {formatCurrency(preview.summary.totalContributed)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Total rendido</dt>
                  <dd className="font-medium tabular-nums text-emerald-700 dark:text-emerald-300">
                    {formatCurrency(preview.summary.totalYield)}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex h-16 items-end gap-px">
                {preview.trajectory
                  .filter((_, index, rows) => {
                    const step = Math.max(1, Math.ceil(rows.length / 36))
                    return index % step === 0 || index === rows.length - 1
                  })
                  .map((row) => (
                    <div
                      key={row.order}
                      className="flex-1 rounded-t bg-emerald-500/80"
                      style={{
                        height: `${Math.max((row.balance / chartMax) * 100, 4)}%`,
                      }}
                      title={`${row.dueDate}: ${formatCurrency(row.balance)}`}
                    />
                  ))}
              </div>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted">
              Preencha os valores para ver quanto junta, quanto rende e em
              quanto tempo.
            </p>
          )}
        </div>

        {previewRows.length > 0 ? (
          <div className="max-h-[28rem] overflow-auto rounded-2xl border border-border/80 bg-surface">
            <table className="w-full text-left text-xs">
              <caption className="sr-only">Trajetória mês a mês</caption>
              <thead className="sticky top-0 bg-surface">
                <tr className="border-b border-border text-muted">
                  <th className="px-3 py-2 font-medium">Mês</th>
                  <th className="px-3 py-2 font-medium">Aporte</th>
                  <th className="px-3 py-2 font-medium">Rendimento</th>
                  <th className="px-3 py-2 font-medium">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row) => (
                  <tr key={row.order} className="border-b border-border/60">
                    <td className="px-3 py-1.5 tabular-nums">
                      {String(row.month).padStart(2, "0")}/{row.year}
                    </td>
                    <td className="px-3 py-1.5 tabular-nums">
                      {formatCurrency(row.contribution)}
                    </td>
                    <td className="px-3 py-1.5 tabular-nums text-emerald-700 dark:text-emerald-300">
                      {formatCurrency(row.yield)}
                    </td>
                    <td className="px-3 py-1.5 font-medium tabular-nums">
                      {formatCurrency(row.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </aside>
    </form>
  )
}
