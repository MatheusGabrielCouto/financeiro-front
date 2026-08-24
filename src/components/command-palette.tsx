"use client"

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { usePathname, useRouter } from "next/navigation"
import { IconClose, IconSearch } from "@/components/icons"
import {
  getCommandPaletteActions,
  type CommandPaletteAction,
} from "@/lib/nav-registry"

const RECENT_KEY = "nexo-cmdk-recent"
const ALL_ACTIONS = getCommandPaletteActions()

const readRecents = (): string[] => {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(RECENT_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string").slice(0, 8)
      : []
  } catch {
    return []
  }
}

const pushRecent = (href: string) => {
  const next = [href, ...readRecents().filter((item) => item !== href)].slice(0, 8)
  window.localStorage.setItem(RECENT_KEY, JSON.stringify(next))
}

const matchesQuery = (action: CommandPaletteAction, needle: string) => {
  if (!needle) return true
  return (
    action.title.toLowerCase().includes(needle) ||
    action.subtitle.toLowerCase().includes(needle) ||
    action.keywords.includes(needle)
  )
}

const ResultGroup = ({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) => (
  <div>
    <p className="px-2 pb-1 text-[0.65rem] font-bold uppercase tracking-wider text-muted">
      {title}
    </p>
    <div className="space-y-0.5">{children}</div>
  </div>
)

export const CommandPalette = () => {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [recents, setRecents] = useState<string[]>([])
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filteredActions = useMemo(() => {
    const needle = query
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
    return ALL_ACTIONS.filter((action) => matchesQuery(action, needle)).slice(0, 24)
  }, [query])

  const recentActions = useMemo(() => {
    return recents
      .map((href) => ALL_ACTIONS.find((action) => action.href === href))
      .filter((action): action is CommandPaletteAction => Boolean(action))
  }, [recents])

  useEffect(() => {
    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handlePointer)
    return () => document.removeEventListener("mousedown", handlePointer)
  }, [])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        event.preventDefault()
        setOpen(false)
        setQuery("")
        inputRef.current?.blur()
        return
      }

      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") {
        return
      }

      event.preventDefault()
      setOpen(true)
      setRecents(readRecents())
      window.setTimeout(() => inputRef.current?.focus(), 0)
    }

    document.addEventListener("keydown", handleKey)
    return () => document.removeEventListener("keydown", handleKey)
  }, [open])

  const handleOpen = () => {
    setOpen(true)
    setRecents(readRecents())
  }

  const handleSelect = (action: CommandPaletteAction) => {
    pushRecent(action.href)
    setRecents(readRecents())
    setOpen(false)
    setQuery("")

    if (action.kind === "quick-transaction") {
      if (!pathname.startsWith("/financeiro")) {
        router.push("/financeiro")
      }
      window.setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent("financeiro:quick-transaction", {
            detail: { mode: "DEBIT" },
          })
        )
      }, pathname.startsWith("/financeiro") ? 0 : 120)
      return
    }

    router.push(action.href)
  }

  return (
    <div
      ref={rootRef}
      className="relative hidden min-w-0 flex-1 md:block md:max-w-md lg:max-w-lg"
    >
      <div className="relative">
        <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            handleOpen()
          }}
          onFocus={handleOpen}
          placeholder="⌘K · buscar ou ações…"
          className="h-9 w-full rounded-xl border border-border/80 bg-background pl-9 pr-8 text-sm outline-none ring-accent transition placeholder:text-muted focus:ring-2"
          aria-label="Buscar páginas e ações rápidas"
          aria-expanded={open}
          aria-controls="command-palette-results"
          autoComplete="off"
        />
        {query ? (
          <button
            type="button"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-muted transition hover:bg-accent-soft/50 hover:text-foreground"
            onClick={() => {
              setQuery("")
              setOpen(false)
            }}
            aria-label="Limpar busca"
          >
            <IconClose className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          id="command-palette-results"
          className="absolute left-0 right-0 top-[calc(100%+0.35rem)] z-50 max-h-[min(70vh,28rem)] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-lg"
          role="listbox"
          aria-label="Resultados da busca"
        >
          {filteredActions.length > 0 ? (
            <ResultGroup title="Ações rápidas">
              {filteredActions.map((action) => {
                const Icon = action.icon
                return (
                  <button
                    key={action.id}
                    type="button"
                    role="option"
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-accent-soft/50"
                    onClick={() => handleSelect(action)}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {action.title}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {action.subtitle}
                      </span>
                    </span>
                  </button>
                )
              })}
            </ResultGroup>
          ) : (
            <p className="px-2 py-3 text-sm text-muted">Nenhuma ação encontrada.</p>
          )}

          {!query.trim() && recentActions.length > 0 ? (
            <div className="mt-2 border-t border-border/60 pt-2">
              <ResultGroup title="Recentes">
                {recentActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <button
                      key={`recent:${action.id}`}
                      type="button"
                      role="option"
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition hover:bg-accent-soft/50"
                      onClick={() => handleSelect(action)}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {action.title}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {action.subtitle}
                        </span>
                      </span>
                    </button>
                  )
                })}
              </ResultGroup>
            </div>
          ) : null}

          <p className="mt-2 border-t border-border/60 px-2 pt-2 text-[0.65rem] text-muted">
            ⌘K / Ctrl+K abre a busca · Esc fecha
          </p>
        </div>
      ) : null}
    </div>
  )
}
