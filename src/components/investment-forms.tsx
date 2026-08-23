"use client"

import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"
import { CurrencyInput } from "@/components/currency-input"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { formatCurrency } from "@/lib/format"
import {
  RATE_PRESETS,
  annualToMonthlyPercent,
  monthlyToAnnualPercent,
} from "@/lib/investment-math"
import type { Investment } from "@/lib/types"

const inputClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none ring-accent focus:ring-2"

const formatPercent = (value: number) =>
  `${value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`

export const EditInvestmentRateForm = ({
  investment,
}: {
  investment: Investment
}) => {
  const router = useRouter()
  const matchingPreset = RATE_PRESETS.find(
    (item) => Math.abs(item.monthlyRate - investment.monthlyRate) < 0.001
  )
  const [presetId, setPresetId] = useState(matchingPreset?.id ?? "custom")
  const [customRate, setCustomRate] = useState(
    investment.monthlyRate.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  )
  const [rateUnit, setRateUnit] = useState<"monthly" | "annual">("monthly")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const monthlyRate =
    RATE_PRESETS.find((item) => item.id === presetId)?.monthlyRate ??
    (rateUnit === "annual"
      ? annualToMonthlyPercent(Number(customRate.replace(",", ".")) || 0)
      : Number(customRate.replace(",", ".")) || 0)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsLoading(true)
    try {
      const response = await fetch(`/api/proxy/investment/${investment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyRate }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(
          typeof data.message === "string"
            ? data.message
            : "Não foi possível atualizar a taxa"
        )
        return
      }
      router.refresh()
    } catch {
      setError("Erro de conexão")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-sm font-medium">Taxa atual</p>
      <p className="text-sm text-muted">
        {formatPercent(investment.monthlyRate)} a.m. ·{" "}
        {formatPercent(monthlyToAnnualPercent(investment.monthlyRate))} a.a.
      </p>
      <div className="flex flex-wrap gap-2">
        {RATE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => setPresetId(preset.id)}
            aria-pressed={presetId === preset.id}
            className={`rounded-full border px-3 py-1.5 text-xs transition ${
              presetId === preset.id
                ? "border-emerald-500 bg-emerald-50 font-semibold dark:bg-emerald-950/40"
                : "border-border hover:bg-background"
            }`}
          >
            {preset.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPresetId("custom")}
          aria-pressed={presetId === "custom"}
          className={`rounded-full border px-3 py-1.5 text-xs transition ${
            presetId === "custom"
              ? "border-emerald-500 bg-emerald-50 font-semibold dark:bg-emerald-950/40"
              : "border-border hover:bg-background"
          }`}
        >
          Personalizado
        </button>
      </div>
      {presetId === "custom" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            value={customRate}
            onChange={(event) => setCustomRate(event.target.value)}
            className={inputClass}
            aria-label="Nova taxa"
          />
          <select
            value={rateUnit}
            onChange={(event) =>
              setRateUnit(event.target.value as "monthly" | "annual")
            }
            className={inputClass}
            aria-label="Unidade da nova taxa"
          >
            <option value="monthly">% ao mês</option>
            <option value="annual">% ao ano</option>
          </select>
        </div>
      ) : null}
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={isLoading}
        className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        aria-label="Salvar nova taxa"
      >
        {isLoading ? "Salvando..." : "Atualizar taxa"}
      </button>
    </form>
  )
}

export const WithdrawInvestmentForm = ({
  investment,
}: {
  investment: Investment
}) => {
  const router = useRouter()
  const [value, setValue] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (value <= 0) {
      setError("Informe um valor para resgatar")
      return
    }
    setIsLoading(true)
    try {
      const response = await fetch(
        `/api/proxy/investment/${investment.id}/withdraw`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value }),
        }
      )
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(
          typeof data.message === "string"
            ? data.message
            : "Não foi possível resgatar"
        )
        return
      }
      router.refresh()
    } catch {
      setError("Erro de conexão")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <p className="text-sm font-medium">Resgatar para o saldo</p>
      <p className="text-xs text-muted">
        Disponível: {formatCurrency(investment.currentAmount)}
      </p>
      <CurrencyInput
        value={value}
        onValueChange={setValue}
        ariaLabel="Valor do resgate"
      />
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={isLoading || investment.currentAmount <= 0}
        className="rounded-xl border border-border px-4 py-2 text-sm font-semibold transition hover:bg-background disabled:opacity-60"
        aria-label="Confirmar resgate"
      >
        {isLoading ? "Resgatando..." : "Resgatar"}
      </button>
    </form>
  )
}

export const InvestmentStatusActions = ({
  investment,
}: {
  investment: Investment
}) => {
  const nextStatus = investment.status === "PAUSED" ? "ACTIVE" : "PAUSED"
  const label =
    investment.status === "PAUSED" ? "Retomar aportes" : "Pausar aportes"

  return (
    <div className="flex flex-wrap gap-2">
      {investment.status !== "COMPLETED" ? (
        <ProxyActionButton
          path={`/investment/${investment.id}`}
          method="PATCH"
          body={{ status: nextStatus }}
          label={label}
          loadingLabel="Salvando..."
          variant="ghost"
          ariaLabel={label}
        />
      ) : null}
      <ProxyActionButton
        path={`/investment/${investment.id}`}
        method="DELETE"
        label="Excluir"
        loadingLabel="Excluindo..."
        variant="danger"
        confirmTitle="Excluir investimento"
        confirmMessage={
          investment.paidCount > 0 && investment.currentAmount > 0
            ? `O saldo de ${formatCurrency(investment.currentAmount)} volta para a carteira.`
            : "Esta ação não pode ser desfeita."
        }
        redirectTo="/financeiro/investimentos"
        ariaLabel={`Excluir investimento ${investment.name}`}
      />
    </div>
  )
}
