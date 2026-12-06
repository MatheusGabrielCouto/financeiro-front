"use client"

import { useState } from "react"
import { CurrencyInput } from "@/components/currency-input"
import { formatCurrency } from "@/lib/format"
import type { InstallmentStatus } from "@/lib/types"

export type ManualInstallment = {
  id: string
  value: number
  status: InstallmentStatus
  /** YYYY-MM-DD */
  date: string
}

type ManualInstallmentsEditorProps = {
  items: ManualInstallment[]
  onChange: (items: ManualInstallment[]) => void
  disabled?: boolean
}

const MAX_GENERATED = 360

let installmentSeq = 0

export const createManualInstallment = (
  partial: Partial<Omit<ManualInstallment, "id">> = {}
): ManualInstallment => {
  installmentSeq += 1
  return {
    id: `manual-${installmentSeq}`,
    value: 0,
    status: "SCHEDULE",
    date: todayKey(),
    ...partial,
  }
}

/** Data de hoje no fuso local, como YYYY-MM-DD (toISOString usaria UTC e viraria "amanhã" à noite). */
export function todayKey() {
  const now = new Date()
  return toKey(now.getFullYear(), now.getMonth(), now.getDate())
}

function toKey(year: number, monthIndex: number, day: number) {
  const date = new Date(year, monthIndex, day)
  const yyyy = date.getFullYear()
  const mm = String(date.getMonth() + 1).padStart(2, "0")
  const dd = String(date.getDate()).padStart(2, "0")
  return `${yyyy}-${mm}-${dd}`
}

/** Soma meses a partir da data-base, mantendo o dia (ou o último dia do mês, ex.: 31/01 → 28/02). */
const addMonthsToKey = (key: string, months: number) => {
  const [year, month, day] = key.split("-").map(Number)
  if (!year || !month || !day) return todayKey()
  const lastDay = new Date(year, month - 1 + months + 1, 0).getDate()
  return toKey(year, month - 1 + months, Math.min(day, lastDay))
}

const formatKey = (key: string) => {
  const [year, month, day] = key.split("-")
  return year && month && day ? `${day}/${month}/${year}` : "—"
}

const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm outline-none ring-accent focus:ring-2 disabled:opacity-60"

const ghostButtonClass =
  "rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition hover:bg-background disabled:opacity-40"

export const ManualInstallmentsEditor = ({
  items,
  onChange,
  disabled = false,
}: ManualInstallmentsEditorProps) => {
  const [genValue, setGenValue] = useState(0)
  const [genCount, setGenCount] = useState("12")
  const [genDate, setGenDate] = useState(() => addMonthsToKey(todayKey(), 1))
  const [genError, setGenError] = useState<string | null>(null)

  const total = items.reduce((sum, item) => sum + (item.value || 0), 0)
  const paidCount = items.filter((item) => item.status === "PAY").length
  const dates = items.map((item) => item.date).filter(Boolean).sort()
  const today = todayKey()
  const hasPastScheduled = items.some(
    (item) => item.status === "SCHEDULE" && item.date && item.date < today
  )
  const firstValue = items[0]?.value ?? 0

  const updateItem = (id: string, patch: Partial<ManualInstallment>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))

  const handleGenerate = () => {
    const count = Number(genCount)
    if (genValue <= 0) {
      setGenError("Informe o valor da parcela")
      return
    }
    if (!Number.isInteger(count) || count < 1 || count > MAX_GENERATED) {
      setGenError(`Informe uma quantidade entre 1 e ${MAX_GENERATED}`)
      return
    }
    if (!genDate) {
      setGenError("Informe a data da primeira parcela")
      return
    }

    setGenError(null)
    onChange(
      Array.from({ length: count }, (_, index) =>
        createManualInstallment({
          value: genValue,
          date: addMonthsToKey(genDate, index),
        })
      )
    )
  }

  const handleAdd = () => {
    const last = items[items.length - 1]
    onChange([
      ...items,
      createManualInstallment({
        value: last?.value ?? 0,
        date: last ? addMonthsToKey(last.date, 1) : todayKey(),
      }),
    ])
  }

  const handleDuplicate = (index: number) => {
    const source = items[index]
    const copy = createManualInstallment({
      value: source.value,
      date: addMonthsToKey(source.date, 1),
    })
    onChange([...items.slice(0, index + 1), copy, ...items.slice(index + 1)])
  }

  const handleRemove = (id: string) => {
    if (items.length === 1) return
    onChange(items.filter((item) => item.id !== id))
  }

  const handleRepeatFirstValue = () =>
    onChange(items.map((item) => ({ ...item, value: firstValue })))

  const handleMarkPastAsPaid = () =>
    onChange(
      items.map((item) =>
        item.status === "SCHEDULE" && item.date && item.date < today
          ? { ...item, status: "PAY" }
          : item
      )
    )

  return (
    <div className="@container space-y-5">
      <div className="space-y-3 rounded-2xl border border-border bg-background p-4">
        <div>
          <p className="text-sm font-semibold">Gerar parcelas rapidamente</p>
          <p className="text-xs text-muted">
            Informe valor, quantidade e a data da primeira. As demais caem um mês
            depois uma da outra. Depois é só ajustar o que for diferente.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 @2xl:grid-cols-[1fr_7rem_1fr_auto] @2xl:items-end">
          <label className="col-span-2 block space-y-1 @2xl:col-span-1">
            <span className="text-xs text-muted">Valor de cada parcela</span>
            <CurrencyInput
              value={genValue}
              onValueChange={setGenValue}
              disabled={disabled}
              ariaLabel="Valor de cada parcela a gerar"
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-muted">Quantidade</span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_GENERATED}
              value={genCount}
              onChange={(event) => setGenCount(event.target.value)}
              disabled={disabled}
              className={inputClass}
              aria-label="Quantidade de parcelas a gerar"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs text-muted">Primeira parcela em</span>
            <input
              type="date"
              value={genDate}
              onChange={(event) => setGenDate(event.target.value)}
              disabled={disabled}
              className={inputClass}
              aria-label="Data da primeira parcela a gerar"
            />
          </label>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={disabled}
            className="col-span-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60 @2xl:col-span-1"
          >
            Gerar parcelas
          </button>
        </div>

        {genError ? (
          <p className="text-xs text-danger" role="alert">
            {genError}
          </p>
        ) : (
          <p className="text-xs text-muted">
            Atenção: gerar substitui a lista de parcelas abaixo.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">
            {items.length} {items.length === 1 ? "parcela" : "parcelas"} · total{" "}
            {formatCurrency(total)}
          </p>
          <p className="text-xs text-muted">
            {dates.length > 0
              ? `De ${formatKey(dates[0])} até ${formatKey(dates[dates.length - 1])}`
              : "Sem datas"}
            {paidCount > 0 ? ` · ${paidCount} já paga(s)` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {items.length > 1 ? (
            <button
              type="button"
              onClick={handleRepeatFirstValue}
              disabled={disabled || firstValue <= 0}
              className={ghostButtonClass}
              title="Copia o valor da primeira parcela para todas"
            >
              Repetir 1º valor em todas
            </button>
          ) : null}
          {hasPastScheduled ? (
            <button
              type="button"
              onClick={handleMarkPastAsPaid}
              disabled={disabled}
              className={ghostButtonClass}
              title="Marca como pagas as parcelas com data anterior a hoje"
            >
              Marcar vencidas como pagas
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleAdd}
            disabled={disabled}
            className={ghostButtonClass}
            aria-label="Adicionar parcela"
          >
            + Adicionar parcela
          </button>
        </div>
      </div>

      <ol className="space-y-2">
        {items.map((item, index) => (
          <li
            key={item.id}
            className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-background p-3 @2xl:grid-cols-[2.25rem_1fr_1fr_8.5rem_auto] @2xl:items-end"
          >
            <span
              className="hidden size-9 items-center justify-center rounded-lg bg-accent-soft text-xs font-semibold text-accent @2xl:inline-flex"
              aria-hidden="true"
            >
              {index + 1}
            </span>

            <label className="block space-y-1">
              <span className="text-xs text-muted @2xl:sr-only">
                Valor · parcela {index + 1}
              </span>
              <CurrencyInput
                required
                value={item.value}
                onValueChange={(value) => updateItem(item.id, { value })}
                disabled={disabled}
                ariaLabel={`Valor da parcela ${index + 1}`}
                className={inputClass}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-muted @2xl:sr-only">Data</span>
              <input
                required
                type="date"
                value={item.date}
                onChange={(event) =>
                  updateItem(item.id, { date: event.target.value })
                }
                disabled={disabled}
                className={inputClass}
                aria-label={`Data da parcela ${index + 1}`}
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-muted @2xl:sr-only">Status</span>
              <select
                value={item.status}
                onChange={(event) =>
                  updateItem(item.id, {
                    status: event.target.value as InstallmentStatus,
                  })
                }
                disabled={disabled}
                className={inputClass}
                aria-label={`Status da parcela ${index + 1}`}
              >
                <option value="SCHEDULE">A pagar</option>
                <option value="PAY">Paga</option>
              </select>
            </label>

            <div className="col-span-2 flex gap-2 @2xl:col-span-1">
              <button
                type="button"
                onClick={() => handleDuplicate(index)}
                disabled={disabled}
                className={ghostButtonClass}
                aria-label={`Duplicar parcela ${index + 1}`}
                title="Cria outra parcela logo abaixo, um mês depois"
              >
                Duplicar
              </button>
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                disabled={disabled || items.length === 1}
                className={`${ghostButtonClass} text-danger`}
                aria-label={`Remover parcela ${index + 1}`}
              >
                Remover
              </button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
