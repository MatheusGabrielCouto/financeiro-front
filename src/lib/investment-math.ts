export const MAX_INVESTMENT_MONTHS = 600

export type YearMonth = {
  year: number
  month: number
}

export type TrajectoryMonth = {
  order: number
  year: number
  month: number
  dueDate: string
  contribution: number
  yield: number
  balance: number
}

export type BuildTrajectoryInput = {
  monthlyAmount: number
  months: number
  monthlyRatePercent: number
  initialAmount: number
  startYear: number
  startMonth: number
  dayOfMonth: number
}

export type RatePreset = {
  id: string
  label: string
  monthlyRate: number
}

export const RATE_PRESETS: RatePreset[] = [
  { id: "poupanca", label: "Poupança", monthlyRate: 0.5 },
  { id: "cdb", label: "CDB 100% CDI", monthlyRate: 0.9 },
  { id: "selic", label: "Tesouro Selic", monthlyRate: 1 },
]

export const roundMoney = (value: number) => Math.round(value * 100) / 100

export const annualToMonthlyPercent = (annualPercent: number) =>
  (Math.pow(1 + annualPercent / 100, 1 / 12) - 1) * 100

export const monthlyToAnnualPercent = (monthlyPercent: number) =>
  (Math.pow(1 + monthlyPercent / 100, 12) - 1) * 100

export const addMonths = (
  year: number,
  month: number,
  count: number
): YearMonth => {
  const total = year * 12 + (month - 1) + count
  return {
    year: Math.floor(total / 12),
    month: (total % 12) + 1,
  }
}

export const clampDayOfMonth = (year: number, month: number, day: number) => {
  const lastDay = new Date(year, month, 0).getDate()
  return Math.min(Math.max(1, day), lastDay)
}

export const formatDateOnly = (year: number, month: number, day: number) => {
  const safeDay = clampDayOfMonth(year, month, day)
  const mm = String(month).padStart(2, "0")
  const dd = String(safeDay).padStart(2, "0")
  return `${year}-${mm}-${dd}`
}

export const buildTrajectory = (
  input: BuildTrajectoryInput
): TrajectoryMonth[] => {
  const months = Math.min(
    Math.max(0, Math.floor(input.months)),
    MAX_INVESTMENT_MONTHS
  )
  const rate = input.monthlyRatePercent / 100
  let balance = roundMoney(input.initialAmount)
  const rows: TrajectoryMonth[] = []

  for (let i = 0; i < months; i++) {
    const yieldAmount = roundMoney(balance * rate)
    const contribution = roundMoney(input.monthlyAmount)
    balance = roundMoney(balance + yieldAmount + contribution)
    const period = addMonths(input.startYear, input.startMonth, i)
    rows.push({
      order: i + 1,
      year: period.year,
      month: period.month,
      dueDate: formatDateOnly(period.year, period.month, input.dayOfMonth),
      contribution,
      yield: yieldAmount,
      balance,
    })
  }

  return rows
}

export const monthsToReachTarget = ({
  targetAmount,
  monthlyAmount,
  monthlyRatePercent,
  initialAmount,
}: {
  targetAmount: number
  monthlyAmount: number
  monthlyRatePercent: number
  initialAmount: number
}) => {
  if (targetAmount <= initialAmount) return 0

  const rate = monthlyRatePercent / 100
  let balance = roundMoney(initialAmount)

  for (let i = 0; i < MAX_INVESTMENT_MONTHS; i++) {
    const yieldAmount = roundMoney(balance * rate)
    balance = roundMoney(balance + yieldAmount + monthlyAmount)
    if (balance >= targetAmount) return i + 1
  }

  return MAX_INVESTMENT_MONTHS + 1
}

export const monthlyAmountToReachTarget = ({
  targetAmount,
  months,
  monthlyRatePercent,
  initialAmount,
}: {
  targetAmount: number
  months: number
  monthlyRatePercent: number
  initialAmount: number
}) => {
  if (months <= 0) return 0

  const rate = monthlyRatePercent / 100
  if (rate === 0) {
    return roundMoney(Math.max(0, (targetAmount - initialAmount) / months))
  }

  const factor = Math.pow(1 + rate, months)
  const needed =
    ((targetAmount - initialAmount * factor) * rate) / (factor - 1)
  return roundMoney(Math.max(0, needed))
}

export const summarizeTrajectory = (
  rows: TrajectoryMonth[],
  initialAmount: number
) => {
  const last = rows[rows.length - 1]
  const totalContributed = roundMoney(
    initialAmount + rows.reduce((sum, row) => sum + row.contribution, 0)
  )
  const totalYield = roundMoney(rows.reduce((sum, row) => sum + row.yield, 0))

  return {
    months: rows.length,
    finalBalance: last?.balance ?? roundMoney(initialAmount),
    totalContributed,
    totalYield,
  }
}

export const defaultStartPeriod = (dayOfMonth: number, now = new Date()) => {
  let year = now.getFullYear()
  let month = now.getMonth() + 1
  if (now.getDate() > dayOfMonth) {
    const next = addMonths(year, month, 1)
    year = next.year
    month = next.month
  }
  return { year, month }
}
