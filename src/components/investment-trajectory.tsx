"use client"

import { useId, useMemo, useState } from "react"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { StatusBadge } from "@/components/status-badge"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Investment, InvestmentContribution } from "@/lib/types"

type FilterId = "todas" | "pagas" | "pagar"

type YearGroup = {
  year: number
  rows: InvestmentContribution[]
  contributed: number
  yieldTotal: number
  closingBalance: number
  paidCount: number
}

const formatCompact = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)

const monthLabel = (value: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    month: "short",
  }).format(new Date(value))

const yearOf = (value: string) => new Date(value).getUTCFullYear()

const startOfDay = (date: Date) => {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

const balanceOf = (row: InvestmentContribution) =>
  row.actualBalanceAfter ?? row.projectedBalance

const yieldOf = (row: InvestmentContribution) =>
  row.actualYield ?? row.projectedYield

export const InvestmentTrajectory = ({
  investment,
}: {
  investment: Investment
}) => {
  const gradientId = useId()
  const today = startOfDay(new Date())
  const currentYear = today.getFullYear()
  const nextId = investment.nextContribution?.id
  const nextYear = investment.nextContribution
    ? yearOf(investment.nextContribution.dueDate)
    : currentYear

  const [filter, setFilter] = useState<FilterId>("todas")
  const [openYears, setOpenYears] = useState<number[]>(() =>
    Array.from(new Set([currentYear, nextYear]))
  )

  const lastPaidIndex = useMemo(() => {
    let index = -1
    investment.contributions.forEach((row, rowIndex) => {
      if (row.status === "PAY") index = rowIndex
    })
    return index
  }, [investment.contributions])

  const groups = useMemo(() => {
    const byYear = new Map<number, InvestmentContribution[]>()
    for (const row of investment.contributions) {
      const year = yearOf(row.dueDate)
      const list = byYear.get(year) ?? []
      list.push(row)
      byYear.set(year, list)
    }

    return Array.from(byYear.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([year, rows]): YearGroup => {
        const last = rows[rows.length - 1]
        return {
          year,
          rows,
          contributed: rows.reduce((sum, row) => sum + row.plannedAmount, 0),
          yieldTotal: rows.reduce((sum, row) => sum + yieldOf(row), 0),
          closingBalance: last ? balanceOf(last) : 0,
          paidCount: rows.filter((row) => row.status === "PAY").length,
        }
      })
  }, [investment.contributions])

  const visibleGroups = groups
    .map((group) => ({
      ...group,
      visibleRows: group.rows.filter((row) => {
        if (filter === "pagas") return row.status === "PAY"
        if (filter === "pagar") return row.status === "SCHEDULE"
        return true
      }),
    }))
    .filter((group) => group.visibleRows.length > 0)

  const projectedContributed =
    investment.initialAmount +
    investment.contributions.reduce((sum, row) => sum + row.plannedAmount, 0)
  const projectedYield = Math.max(
    0,
    investment.projectedFinal - projectedContributed
  )
  const nowYieldShare =
    investment.currentAmount > 0
      ? investment.totalYield / investment.currentAmount
      : 0
  const finalYieldShare =
    investment.projectedFinal > 0 ? projectedYield / investment.projectedFinal : 0

  const chart = useMemo(() => {
    const rows = investment.contributions
    if (rows.length === 0) return null

    const width = 720
    const height = 220
    const pad = { top: 18, right: 12, bottom: 32, left: 56 }
    const innerW = width - pad.left - pad.right
    const innerH = height - pad.top - pad.bottom
    const max = Math.max(...rows.map(balanceOf), 1)
    const count = rows.length
    const xAt = (index: number) =>
      count === 1
        ? pad.left + innerW / 2
        : pad.left + (index / (count - 1)) * innerW
    const yAt = (value: number) => pad.top + (1 - value / max) * innerH

    const toLine = (from: number, to: number) =>
      rows
        .slice(from, to)
        .map((row, offset) => {
          const index = from + offset
          const command = offset === 0 ? "M" : "L"
          return `${command}${xAt(index).toFixed(1)} ${yAt(balanceOf(row)).toFixed(1)}`
        })
        .join(" ")

    const paidEnd = lastPaidIndex >= 0 ? lastPaidIndex + 1 : 0
    const paidLine = paidEnd > 0 ? toLine(0, paidEnd) : ""
    const restStart = Math.max(paidEnd - 1, 0)
    const restLine = toLine(restStart, count)

    const area = `${toLine(0, count)} L ${xAt(count - 1).toFixed(1)} ${yAt(0).toFixed(1)} L ${xAt(0).toFixed(1)} ${yAt(0).toFixed(1)} Z`

    const ticks = [0, 0.5, 1].map((ratio) => ({
      value: max * ratio,
      y: yAt(max * ratio),
    }))

    const xLabels = [0, Math.floor((count - 1) / 2), count - 1]
      .filter((index, pos, list) => list.indexOf(index) === pos)
      .flatMap((index) => {
        const row = rows[index]
        if (!row) return []
        return [
          {
            x: xAt(index),
            label: `${String(new Date(row.dueDate).getUTCMonth() + 1).padStart(2, "0")}/${yearOf(row.dueDate)}`,
          },
        ]
      })

    const hereIndex = lastPaidIndex >= 0 ? lastPaidIndex : 0
    const here = rows[hereIndex]

    return {
      width,
      height,
      pad,
      ticks,
      xLabels,
      area,
      paidLine,
      restLine,
      here:
        here && count > 0
          ? {
              x: xAt(hereIndex),
              y: yAt(balanceOf(here)),
              label: lastPaidIndex >= 0 ? "Agora" : "Início",
            }
          : null,
    }
  }, [investment.contributions, lastPaidIndex])

  const handleToggleYear = (year: number) => {
    setOpenYears((prev) =>
      prev.includes(year) ? prev.filter((item) => item !== year) : [...prev, year]
    )
  }

  const filters: Array<{ id: FilterId; label: string }> = [
    { id: "todas", label: "Toda a jornada" },
    { id: "pagas", label: "Já feitas" },
    { id: "pagar", label: "A pagar" },
  ]

  return (
    <section className="rounded-2xl border border-border/80 bg-surface p-5 shadow-sm shadow-slate-200/40 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
            Trajetória
          </h2>
          <p className="mt-1 max-w-xl text-sm text-muted">
            Cada mês entra o aporte, rende sobre o que já está investido, e o
            saldo sobe. A parte clara ainda é projeção.
          </p>
        </div>
        <p className="text-sm text-muted">
          {investment.paidCount} de {investment.months} aportes
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <article className="rounded-xl border border-border/70 bg-background/60 p-4">
          <p className="text-sm font-medium">Até agora</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums">
            {formatCurrency(investment.currentAmount)}
          </p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="flex h-full">
              <div
                className="h-full bg-slate-500"
                style={{
                  width: `${Math.max((1 - nowYieldShare) * 100, 0)}%`,
                }}
              />
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${Math.max(nowYieldShare * 100, 0)}%` }}
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">
            {formatCurrency(investment.totalContributed)} que você juntou ·{" "}
            <span className="text-emerald-700 dark:text-emerald-300">
              {formatCurrency(investment.totalYield)} de rendimento
            </span>
          </p>
        </article>
        <article className="rounded-xl border border-border/70 bg-background/60 p-4">
          <p className="text-sm font-medium">No último mês do plano</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums">
            {formatCurrency(investment.projectedFinal)}
          </p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div className="flex h-full">
              <div
                className="h-full bg-slate-500"
                style={{
                  width: `${Math.max((1 - finalYieldShare) * 100, 0)}%`,
                }}
              />
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${Math.max(finalYieldShare * 100, 0)}%` }}
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">
            {formatCurrency(projectedContributed)} em aportes ·{" "}
            <span className="text-emerald-700 dark:text-emerald-300">
              {formatCurrency(projectedYield)} rendidos
            </span>
          </p>
        </article>
      </div>

      {chart ? (
        <div className="mt-5 overflow-x-auto">
          <svg
            viewBox={`0 0 ${chart.width} ${chart.height}`}
            className="h-52 w-full min-w-[28rem]"
            role="img"
            aria-label="Saldo do investimento ao longo dos meses, com valores já realizados e o restante projetado"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {chart.ticks.map((tick) => (
              <g key={tick.y}>
                <line
                  x1={chart.pad.left}
                  x2={chart.width - chart.pad.right}
                  y1={tick.y}
                  y2={tick.y}
                  className="stroke-border"
                  strokeWidth="1"
                />
                <text
                  x={chart.pad.left - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-muted text-[11px]"
                >
                  {formatCompact(tick.value)}
                </text>
              </g>
            ))}
            <path d={chart.area} fill={`url(#${gradientId})`} />
            {chart.paidLine ? (
              <path
                d={chart.paidLine}
                fill="none"
                className="stroke-emerald-600 dark:stroke-emerald-400"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            <path
              d={chart.restLine}
              fill="none"
              className="stroke-emerald-600/40 dark:stroke-emerald-400/40"
              strokeWidth="2.5"
              strokeDasharray="5 5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {chart.here ? (
              <g>
                <line
                  x1={chart.here.x}
                  x2={chart.here.x}
                  y1={chart.pad.top}
                  y2={chart.height - chart.pad.bottom}
                  className="stroke-emerald-700 dark:stroke-emerald-300"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <circle
                  cx={chart.here.x}
                  cy={chart.here.y}
                  r="4.5"
                  className="fill-emerald-600 dark:fill-emerald-300"
                />
                <text
                  x={chart.here.x + 8}
                  y={chart.pad.top + 12}
                  className="fill-emerald-800 text-[11px] font-semibold dark:fill-emerald-200"
                >
                  {chart.here.label}
                </text>
              </g>
            ) : null}
            {chart.xLabels.map((item) => (
              <text
                key={`${item.x}-${item.label}`}
                x={item.x}
                y={chart.height - 10}
                textAnchor="middle"
                className="fill-muted text-[11px]"
              >
                {item.label}
              </text>
            ))}
          </svg>
          <div className="mt-1 flex flex-wrap gap-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-emerald-600" />
              Realizado
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded border border-dashed border-emerald-500" />
              Projetado
            </span>
          </div>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {filters.map((item) => {
          const selected = filter === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={selected}
              className={`min-h-10 rounded-full px-3.5 text-sm font-medium transition ${
                selected
                  ? "bg-emerald-700 text-white dark:bg-emerald-600"
                  : "border border-border hover:bg-background"
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      {visibleGroups.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
          Nenhum mês neste filtro.
        </p>
      ) : (
        <ul className="mt-4 space-y-2">
          {visibleGroups.map((group) => {
            const isOpen = openYears.includes(group.year)
            return (
              <li
                key={group.year}
                className="overflow-hidden rounded-xl border border-border/80"
              >
                <button
                  type="button"
                  onClick={() => handleToggleYear(group.year)}
                  aria-expanded={isOpen}
                  className="flex min-h-12 w-full flex-wrap items-center justify-between gap-2 bg-background/70 px-4 py-3 text-left transition hover:bg-background"
                >
                  <span className="font-[family-name:var(--font-display)] text-base font-semibold">
                    {group.year}
                    {group.year === currentYear ? (
                      <span className="ml-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        este ano
                      </span>
                    ) : null}
                  </span>
                  <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span>
                      {group.paidCount}/{group.rows.length} aportes
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-300">
                      +{formatCurrency(group.yieldTotal)} rendido
                    </span>
                    <span className="font-medium text-foreground tabular-nums">
                      {formatCurrency(group.closingBalance)} no fim
                    </span>
                  </span>
                </button>
                {isOpen ? (
                  <ul className="divide-y divide-border/70 border-t border-border/70">
                    {group.visibleRows.map((row) => {
                      const due = startOfDay(new Date(row.dueDate))
                      const isNext = row.id === nextId
                      const isOverdue =
                        row.status === "SCHEDULE" && due < today
                      const isCurrentMonth =
                        due.getFullYear() === today.getFullYear() &&
                        due.getMonth() === today.getMonth()

                      return (
                        <li
                          key={row.id}
                          className={`flex flex-wrap items-center gap-3 px-4 py-3 ${
                            isNext
                              ? "bg-emerald-50/80 dark:bg-emerald-950/30"
                              : isOverdue
                                ? "bg-red-50/50 dark:bg-red-950/20"
                                : ""
                          }`}
                        >
                          <div className="min-w-[6.5rem]">
                            <p className="text-sm font-semibold capitalize">
                              {monthLabel(row.dueDate)}
                            </p>
                            <p className="text-xs text-muted">
                              {formatDate(row.dueDate)}
                            </p>
                          </div>
                          <div className="grid min-w-0 flex-1 grid-cols-3 gap-2 text-sm">
                            <div>
                              <p className="text-[11px] text-muted">Aporte</p>
                              <p className="tabular-nums">
                                {formatCurrency(row.plannedAmount)}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-muted">Rende</p>
                              <p className="tabular-nums text-emerald-700 dark:text-emerald-300">
                                {formatCurrency(yieldOf(row))}
                              </p>
                            </div>
                            <div>
                              <p className="text-[11px] text-muted">Saldo</p>
                              <p className="font-semibold tabular-nums">
                                {formatCurrency(balanceOf(row))}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {isNext ? (
                              <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-[11px] font-medium text-white">
                                Próximo
                              </span>
                            ) : isOverdue ? (
                              <span className="rounded-md bg-red-50 px-2 py-0.5 text-[11px] font-medium text-danger dark:bg-red-950/40">
                                Atrasado
                              </span>
                            ) : isCurrentMonth && row.status === "SCHEDULE" ? (
                              <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-warning dark:bg-amber-950/40">
                                Este mês
                              </span>
                            ) : (
                              <StatusBadge status={row.status} />
                            )}
                            {row.status === "SCHEDULE" &&
                            investment.status === "ACTIVE" ? (
                              <ProxyActionButton
                                path={`/investment/contribution/${row.id}`}
                                method="PATCH"
                                label="Aportar"
                                loadingLabel="..."
                                variant="primary"
                                ariaLabel={`Pagar aporte de ${formatDate(row.dueDate)} em ${investment.name}`}
                              />
                            ) : null}
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
