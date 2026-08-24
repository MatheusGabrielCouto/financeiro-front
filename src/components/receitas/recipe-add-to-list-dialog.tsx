"use client"

import { FormEvent, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { IconClose, IconPlus } from "@/components/icons"
import type { RecipeShoppingList, RecipeShoppingListSummary } from "@/lib/types"

type RecipeAddToListDialogProps = {
  recipeId: string
  recipeTitle: string
  open: boolean
  onClose: () => void
}

export const RecipeAddToListDialog = ({
  recipeId,
  recipeTitle,
  open,
  onClose,
}: RecipeAddToListDialogProps) => {
  const router = useRouter()
  const [lists, setLists] = useState<RecipeShoppingListSummary[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newTitle, setNewTitle] = useState("")

  useEffect(() => {
    if (!open) return

    const loadLists = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await fetch("/api/proxy/recipe/shopping-list")
        if (!response.ok) {
          setError("Não foi possível carregar as listas")
          return
        }
        const data = (await response.json()) as RecipeShoppingListSummary[]
        setLists(data)
      } catch {
        setError("Não foi possível carregar as listas")
      } finally {
        setIsLoading(false)
      }
    }

    void loadLists()
  }, [open])

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSaving(true)
    setError(null)
    try {
      const response = await fetch("/api/proxy/recipe/shopping-list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipeIds: [recipeId],
          title: newTitle.trim() || undefined,
        }),
      })
      if (!response.ok) {
        setError("Não foi possível criar a lista")
        return
      }
      const data = (await response.json()) as RecipeShoppingList
      onClose()
      router.push(`/pessoal/receitas/listas/${data.id}`)
      router.refresh()
    } catch {
      setError("Não foi possível criar a lista")
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddToList = async (listId: string) => {
    setIsSaving(true)
    setError(null)
    try {
      const response = await fetch(`/api/proxy/recipe/shopping-list/${listId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ addRecipeIds: [recipeId] }),
      })
      if (!response.ok) {
        setError("Não foi possível adicionar à lista")
        return
      }
      onClose()
      router.push(`/pessoal/receitas/listas/${listId}`)
      router.refresh()
    } catch {
      setError("Não foi possível adicionar à lista")
    } finally {
      setIsSaving(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-to-list-title"
    >
      <button
        type="button"
        className="absolute inset-0"
        aria-label="Fechar"
        onClick={onClose}
      />
      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-border bg-surface p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="add-to-list-title"
              className="font-[family-name:var(--font-display)] text-lg font-semibold"
            >
              Adicionar à lista
            </h2>
            <p className="mt-1 text-sm text-muted">{recipeTitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border"
            aria-label="Fechar"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        {error ? <p className="mt-4 text-sm text-danger">{error}</p> : null}

        <form onSubmit={handleCreate} className="mt-5 space-y-3">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">Nova lista</span>
            <input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none ring-accent focus:ring-2"
              placeholder="Ex.: Feira de sábado"
              aria-label="Nome da nova lista"
            />
          </label>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            <IconPlus className="h-4 w-4" />
            {isSaving ? "Salvando..." : "Criar lista com esta receita"}
          </button>
        </form>

        <div className="mt-6">
          <p className="text-sm font-semibold">Listas existentes</p>
          {isLoading ? (
            <p className="mt-3 text-sm text-muted">Carregando...</p>
          ) : lists.length === 0 ? (
            <p className="mt-3 text-sm text-muted">Você ainda não tem listas salvas.</p>
          ) : (
            <ul className="mt-3 max-h-56 space-y-2 overflow-y-auto">
              {lists.map((list) => (
                <li key={list.id}>
                  <button
                    type="button"
                    onClick={() => handleAddToList(list.id)}
                    disabled={isSaving}
                    className="flex w-full items-center justify-between rounded-xl border border-border px-4 py-3 text-left text-sm transition hover:bg-accent-soft/40 disabled:opacity-60"
                  >
                    <span className="font-semibold">{list.title}</span>
                    <span className="text-xs text-muted">
                      {list.itemCount} item{list.itemCount === 1 ? "" : "s"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
