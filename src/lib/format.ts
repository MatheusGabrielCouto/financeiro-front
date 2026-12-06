export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)

export const parseCurrencyInput = (raw: string) => {
  const digits = raw.replace(/\D/g, "")
  if (!digits) return 0
  return Number(digits) / 100
}

export const maskCurrencyInput = (raw: string) => {
  const amount = parseCurrencyInput(raw)
  if (!raw.replace(/\D/g, "")) return ""
  return formatCurrency(amount)
}

export const formatDate = (value: string | Date) =>
  new Intl.DateTimeFormat("pt-BR").format(new Date(value))

/** Formats a `YYYY-MM-DD` date key without shifting timezone (unlike `new Date(key)`). */
export const formatDateKey = (dateKey: string) => {
  const [year, month, day] = dateKey.split("-")
  return `${day}/${month}/${year}`
}

export const formatMonthLabel = (month: number, year: number) => {
  const date = new Date(year, month - 1, 1)
  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(date)
}

export const getCurrentMonthYear = () => {
  const now = new Date()
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  }
}

/** "YYYY-MM" do mês informado (1-12), pronto para <input type="month">. */
export const toMonthInputValue = (month: number, year: number) =>
  `${year}-${String(month).padStart(2, "0")}`

/** "YYYY-MM" do mês seguinte ao informado (1-12). */
export const nextMonthInputValue = (month: number, year: number) =>
  month === 12 ? toMonthInputValue(1, year + 1) : toMonthInputValue(month + 1, year)
