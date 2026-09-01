"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { IconCheck, IconClose } from "@/components/icons"
import { formatIngredientLine } from "@/lib/recipe-labels"
import type { RecipeShoppingListPreview } from "@/lib/types"

type RecipeShoppingListDialogProps = {
  open: boolean
  recipeIds: string[]
  onClose: () => void
}

const formatDefaultTitle = (recipeCount: number) => {
  const date = new Date().toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  })
  return `Lista — ${recipeCount} receita${recipeCount === 1 ? "" : "s"} — ${date}`
}

export const RecipeShoppingListDialog = ({
  open,
  recipeIds,
  onClose,
}: RecipeShoppingListDialogProps) => {
  const router = useRouter()
  const [preview, setPreview] = useState<RecipeShoppingListPreview | null>(null)
  const [title, setTitle] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || recipeIds.length === 0) {
      setPreview(null)
      setError(null)
      return
    }

    const loadPreview = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await fetch("/api/proxy/recipe/shopping-list/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ recipeIds }),
        })
        if (!response.ok) {
          throw new Error("Não foi possível gerar a prévia da lista")
        }
        const data = (await response.json()) as RecipeShoppingListPreview
        setPreview(data)
        setTitle(formatDefaultTitle(data.recipes.length))
      } catch {
        setError("Não foi possível gerar a prévia da lista")
      } finally {
        setIsLoading(false)
      }
    }

    void loadPreview()
  }, [open, recipeIds])

  const handleSave = async () => {
    if (!title.trim() || recipeIds.length === 0) return

    setIsSaving(true)
    setError(null)
    try {
      const response = await fetch("/api/proxy/recipe/shopping-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipeIds, title: title.trim() }),
      })
      if (!response.ok) {
        throw new Error("Não foi possível salvar a lista")
      }
      const data = (await response.json()) as { id: string }
      router.push(`/pessoal/receitas/listas/${data.id}`)
      onClose()
    } catch {
      setError("Não foi possível salvar a lista")
    } finally {
      setIsSaving(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shopping-list-dialog-title"
    >
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Fechar"
        onClick={onClose}
      />

      <div className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border/70 bg-surface shadow-xl sm:max-h-[90vh] sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-border/70 px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Lista de compras
            </p>
            <h2
              id="shopping-list-dialog-title"
              className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight sm:text-xl"
            >
              Prévia da lista
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border transition hover:bg-accent-soft/40"
            aria-label="Fechar"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-12 animate-pulse rounded-2xl bg-accent-soft/30"
                />
              ))}
            </div>
          ) : null}

          {error ? (
            <p className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
              {error}
            </p>
          ) : null}

          {preview && !isLoading ? (
            <div className="space-y-5">
              <div>
                <label htmlFor="shopping-list-title" className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Título
                </label>
                <input
                  id="shopping-list-title"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none ring-accent focus:ring-2"
                />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Receitas ({preview.recipes.length})
                </p>
                <div className="recipe-chip-scroll mt-2">
                  {preview.recipes.map((recipe) => (
                    <span
                      key={recipe.id}
                      className="shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium"
                    >
                      {recipe.title}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  Ingredientes ({preview.items.length})
                </p>
                <ul className="mt-3 space-y-2">
                  {preview.items.map((item, index) => (
                    <li
                      key={`${item.name}-${index}`}
                      className="recipe-section-card px-4 py-3 text-sm"
                    >
                      {formatIngredientLine(item)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </div>

        <div className="recipe-safe-bottom flex gap-2 border-t border-border/70 px-4 pt-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-accent-soft/40 sm:py-2.5"
          >
            Voltar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading || isSaving || !preview || !title.trim()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 sm:py-2.5"
          >
            <IconCheck className="h-4 w-4 shrink-0" aria-hidden />
            {isSaving ? "Salvando..." : "Salvar lista"}
          </button>
        </div>
      </div>
    </div>
  )
}
