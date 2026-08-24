const UNICODE_FRACTIONS: Record<string, number> = {
  "½": 0.5,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "¼": 0.25,
  "¾": 0.75,
  "⅕": 0.2,
  "⅖": 0.4,
  "⅗": 0.6,
  "⅘": 0.8,
  "⅙": 1 / 6,
  "⅚": 5 / 6,
  "⅛": 0.125,
  "⅜": 0.375,
  "⅝": 0.625,
  "⅞": 0.875,
}

const parseSimpleNumber = (raw: string): number | null => {
  const value = raw.trim().replace(",", ".")
  if (!value) return null

  if (UNICODE_FRACTIONS[value] !== undefined) {
    return UNICODE_FRACTIONS[value]
  }

  const mixed = value.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/)
  if (mixed) {
    const whole = Number(mixed[1])
    const num = Number(mixed[2])
    const den = Number(mixed[3])
    if (den === 0) return null
    return whole + num / den
  }

  const fraction = value.match(/^(\d+)\s*\/\s*(\d+)$/)
  if (fraction) {
    const num = Number(fraction[1])
    const den = Number(fraction[2])
    if (den === 0) return null
    return num / den
  }

  if (!/^\d+(\.\d+)?$/.test(value)) return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const formatScaledNumber = (value: number) => {
  if (Math.abs(value - Math.round(value)) < 0.01) {
    return String(Math.round(value))
  }

  const rounded = Math.round(value * 100) / 100
  return String(rounded).replace(".", ",")
}

export const scaleQuantity = (quantity: string | null | undefined, scale: number) => {
  if (!quantity?.trim() || scale === 1) return quantity ?? null

  const raw = quantity.trim()
  const range = raw.split(/\s*[-–—]\s*/)
  if (range.length === 2) {
    const start = parseSimpleNumber(range[0])
    const end = parseSimpleNumber(range[1])
    if (start === null || end === null) return quantity
    return `${formatScaledNumber(start * scale)}-${formatScaledNumber(end * scale)}`
  }

  const parsed = parseSimpleNumber(raw)
  if (parsed === null) return quantity
  return formatScaledNumber(parsed * scale)
}

export const getServingsScale = (baseServings: number | null | undefined, currentServings: number) => {
  if (!baseServings || baseServings <= 0 || currentServings <= 0) return 1
  return currentServings / baseServings
}
