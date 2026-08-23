import type { ConnectorAppStatus } from "@/lib/types"

export const connectorStatusLabel = (status: ConnectorAppStatus) => {
  if (status === "up") return "Online"
  if (status === "down") return "Offline"
  return "Não configurado"
}

export const connectorStatusClasses = (status: ConnectorAppStatus) => {
  if (status === "up") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
  }
  if (status === "down") {
    return "border-danger/30 bg-danger/10 text-danger"
  }
  return "border-border bg-background/60 text-muted"
}

export const connectorCardRing = (status: ConnectorAppStatus) => {
  if (status === "up") return "border-emerald-500/40"
  if (status === "down") return "border-danger/40"
  return "border-border/70"
}
