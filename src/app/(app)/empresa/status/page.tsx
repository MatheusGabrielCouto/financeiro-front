import Link from "next/link"
import { redirect } from "next/navigation"
import { ConnectorRefreshButton } from "@/components/empresa/connector-refresh-button"
import { ApiError } from "@/lib/api-server"
import {
  connectorCardRing,
  connectorStatusClasses,
  connectorStatusLabel,
} from "@/lib/connector-status"
import { getConnectorStatus } from "@/lib/finance-api"
import { formatDate } from "@/lib/format"

const EmpresaStatusPage = async () => {
  try {
    const status = await getConnectorStatus()
    const onlineCount = status.apps.filter((app) => app.status === "up").length
    const checkedLabel = (() => {
      try {
        return formatDate(status.checkedAt)
      } catch {
        return status.checkedAt
      }
    })()

    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-3xl border border-border/70 dark:border-border/50">
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 px-5 py-6 text-white md:px-7 md:py-7">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-cyan-400/15 blur-3xl" />

            <div className="relative flex flex-wrap items-start justify-between gap-5">
              <div className="max-w-2xl">
                <Link
                  href="/empresa"
                  className="text-sm font-medium text-cyan-200/90 transition hover:text-white"
                >
                  ← Empresa
                </Link>
                <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                  Status das aplicações
                </h1>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
                  Ping em <code className="text-xs text-cyan-100">GET /health</code> de cada backend
                  conectado. {onlineCount} de {status.apps.length} online.
                </p>
                <p className="mt-3 text-xs text-slate-400">Última verificação: {checkedLabel}</p>
              </div>

              <ConnectorRefreshButton className="interactive-lift inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15 disabled:opacity-60" />
            </div>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-3">
          {status.apps.map((app) => (
            <article
              key={app.id}
              className={`rounded-2xl border bg-surface p-5 ${connectorCardRing(app.status)}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                    {app.label}
                  </h2>
                  <p className="mt-1 break-all text-xs text-muted">
                    {app.baseUrl || "URL não configurada"}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${connectorStatusClasses(app.status)}`}
                >
                  {connectorStatusLabel(app.status)}
                </span>
              </div>

              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Latência</dt>
                  <dd className="font-semibold">
                    {app.latencyMs !== null ? `${app.latencyMs} ms` : "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">HTTP</dt>
                  <dd className="font-semibold">{app.httpStatus ?? "—"}</dd>
                </div>
              </dl>

              {app.error ? (
                <p className="mt-4 rounded-xl border border-danger/20 bg-danger/5 px-3 py-2 text-xs text-danger">
                  {app.error}
                </p>
              ) : null}
            </article>
          ))}
        </div>

        <section className="rounded-2xl border border-border/70 bg-surface p-5 text-sm text-muted">
          <p className="font-semibold text-foreground">Contrato esperado</p>
          <p className="mt-2">
            Cada backend deve responder <code className="text-xs">200</code> em{" "}
            <code className="text-xs">GET /health</code> sem autenticação. Configure as URLs no
            ambiente do financeiro-back:
          </p>
          <ul className="mt-3 list-inside list-disc space-y-1 font-mono text-xs">
            <li>FINANCEIRO_HEALTH_URL</li>
            <li>DELIVERY_API_URL</li>
            <li>CONTROLE_ANIMAL_API_URL</li>
          </ul>
        </section>
      </div>
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login")
    }
    throw error
  }
}

export default EmpresaStatusPage
