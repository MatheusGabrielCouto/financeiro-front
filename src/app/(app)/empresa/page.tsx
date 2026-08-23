import Link from "next/link"
import { redirect } from "next/navigation"
import { IconPulse } from "@/components/icons"
import { ModuleCard } from "@/components/module-card"
import { ApiError } from "@/lib/api-server"
import {
  connectorCardRing,
  connectorStatusClasses,
  connectorStatusLabel,
} from "@/lib/connector-status"
import { getConnectorStatus } from "@/lib/finance-api"
import { findModuleById } from "@/lib/nav-registry"
import type { ConnectorStatusResponse } from "@/lib/types"

const statusModule = findModuleById("status-apps")!

const loadConnectorStatus = async (): Promise<ConnectorStatusResponse | null> => {
  try {
    return await getConnectorStatus()
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) throw error
    return null
  }
}

const EmpresaPage = async () => {
  try {
    const status = await loadConnectorStatus()
    const configured = status?.apps.filter((app) => app.status !== "unconfigured") ?? []
    const online = configured.filter((app) => app.status === "up").length
    const offline = configured.filter((app) => app.status === "down").length
    const unconfigured =
      status?.apps.filter((app) => app.status === "unconfigured").length ?? 0

    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-3xl border border-border/70 dark:border-border/50">
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950 px-5 py-6 text-white md:px-7 md:py-7">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-sky-400/15 blur-3xl" />

            <div className="relative max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200/90">
                Empresa
              </p>
              <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                Visão geral
              </h1>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
                Conecte e monitore os backends das suas aplicações: Financeiro, Delivery e Controle
                Animal.
              </p>
            </div>

            <div className="relative mt-7 grid grid-cols-3 gap-3 sm:max-w-xl">
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-xs text-slate-300 sm:text-sm">Online</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold sm:text-2xl">
                  {status ? online : "—"}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-xs text-slate-300 sm:text-sm">Offline</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold sm:text-2xl">
                  {status ? offline : "—"}
                </p>
              </article>
              <article className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-xs text-slate-300 sm:text-sm">Sem URL</p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold sm:text-2xl">
                  {status ? unconfigured : "—"}
                </p>
              </article>
            </div>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <ModuleCard
            module={statusModule}
            actionLabel="Abrir status"
            actionHref="/empresa/status"
          >
            {status ? (
              <div className="space-y-3">
                <p className="text-sm text-muted">
                  {online} de {configured.length || status.apps.length} aplicação
                  {configured.length === 1 ? "" : "ões"} online
                </p>
                <ul className="space-y-2">
                  {status.apps.map((app) => (
                    <li
                      key={app.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 ${connectorCardRing(app.status)}`}
                    >
                      <span className="text-sm font-semibold">{app.label}</span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${connectorStatusClasses(app.status)}`}
                      >
                        {connectorStatusLabel(app.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-sm text-muted">
                Não foi possível carregar o status agora. Abra o painel para tentar de novo.
              </p>
            )}
          </ModuleCard>

          <article className="panel p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300">
                <IconPulse className="h-4 w-4" />
              </span>
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight">
                  Como configurar
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Defina <code className="text-xs">DELIVERY_API_URL</code> e{" "}
                  <code className="text-xs">CONTROLE_ANIMAL_API_URL</code> no backend do Financeiro.
                  Cada app deve expor <code className="text-xs">GET /health</code> público.
                </p>
                <Link
                  href="/empresa/status"
                  className="mt-4 inline-flex text-sm font-semibold text-accent hover:underline"
                >
                  Ir para o conector
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login")
    }
    throw error
  }
}

export default EmpresaPage
