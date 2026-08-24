"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { Recipe } from "@/lib/types"

type RecipeLifecycleActionsProps = {
  recipe: Recipe
}

export const RecipeLifecycleActions = ({ recipe }: RecipeLifecycleActionsProps) => {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const isArchived = Boolean(recipe.archivedAt)

  const handleDuplicate = async () => {
    setIsBusy(true)
    setError(null)
    try {
      const response = await fetch(`/api/proxy/recipe/${recipe.id}/duplicate`, {
        method: "POST",
      })
      if (!response.ok) {
        setError("Não foi possível duplicar")
        return
      }
      const data = (await response.json()) as Recipe
      router.push(`/pessoal/receitas/${data.id}`)
      router.refresh()
    } catch {
      setError("Não foi possível duplicar")
    } finally {
      setIsBusy(false)
    }
  }

  const handleArchiveToggle = async () => {
    setIsBusy(true)
    setError(null)
    try {
      const path = isArchived ? "unarchive" : "archive"
      const response = await fetch(`/api/proxy/recipe/${recipe.id}/${path}`, {
        method: "POST",
      })
      if (!response.ok) {
        setError(isArchived ? "Não foi possível desarquivar" : "Não foi possível arquivar")
        return
      }
      if (isArchived) {
        router.refresh()
        return
      }
      router.push("/pessoal/receitas")
      router.refresh()
    } catch {
      setError(isArchived ? "Não foi possível desarquivar" : "Não foi possível arquivar")
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleDuplicate}
          disabled={isBusy}
          className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40 disabled:opacity-60"
        >
          Duplicar
        </button>
        <button
          type="button"
          onClick={handleArchiveToggle}
          disabled={isBusy}
          className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40 disabled:opacity-60"
        >
          {isArchived ? "Desarquivar" : "Arquivar"}
        </button>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  )
}
