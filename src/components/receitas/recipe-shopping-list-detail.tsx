"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"
import { IconCheck, IconTrash } from "@/components/icons"
import { formatIngredientLine } from "@/lib/recipe-labels"
import type { RecipeShoppingList } from "@/lib/types"

type RecipeShoppingListDetailProps = {
  initialList: RecipeShoppingList
}

export const RecipeShoppingListDetail = ({ initialList }: RecipeShoppingListDetailProps) => {
  const router = useRouter()
  const [list, setList] = useState(initialList)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkedCount = list.items.filter((item) => item.checked).length
  const progress = list.items.length > 0 ? Math.round((checkedCount / list.items.length) * 100) : 0

  const persistItem = useCallback(
    async (itemId: string, checked: boolean) => {
      setList((current) => ({
        ...current,
        items: current.items.map((item) =>
          item.id === itemId ? { ...item, checked } : item
        ),
      }))

      try {
        await fetch(`/api/proxy/recipe/shopping-list/${list.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: [{ id: itemId, checked }] }),
        })
      } catch {
        setError("Erro ao salvar item")
        setList((current) => ({
          ...current,
          items: current.items.map((item) =>
            item.id === itemId ? { ...item, checked: !checked } : item
          ),
        }))
      }
    },
    [list.id]
  )

  const handleToggleItem = (itemId: string) => {
    const item = list.items.find((entry) => entry.id === itemId)
    if (!item) return
    void persistItem(itemId, !item.checked)
  }

  const handleAction = async (action: "regenerate" | "reset" | "delete") => {
    setIsBusy(true)
    setError(null)

    try {
      if (action === "delete") {
        const confirmed = window.confirm("Excluir esta lista de compras?")
        if (!confirmed) {
          setIsBusy(false)
          return
        }

        const response = await fetch(`/api/proxy/recipe/shopping-list/${list.id}`, {
          method: "DELETE",
        })
        if (!response.ok) throw new Error()
        router.push("/pessoal/receitas/listas")
        return
      }

      const endpoint =
        action === "regenerate"
          ? `/api/proxy/recipe/shopping-list/${list.id}/regenerate`
          : `/api/proxy/recipe/shopping-list/${list.id}/reset-checks`

      const response = await fetch(endpoint, { method: "POST" })
      if (!response.ok) throw new Error()
      const data = (await response.json()) as RecipeShoppingList
      setList(data)
      router.refresh()
    } catch {
      setError("Não foi possível concluir a ação")
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="panel p-5 md:p-6">
        <Link
          href="/pessoal/receitas/listas"
          className="text-sm font-semibold text-accent hover:underline"
        >
          ← Listas de compras
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
              {list.title}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {checkedCount} de {list.items.length} itens marcados
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleAction("reset")}
              disabled={isBusy}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40 disabled:opacity-50"
            >
              Resetar checks
            </button>
            <button
              type="button"
              onClick={() => handleAction("regenerate")}
              disabled={isBusy}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40 disabled:opacity-50"
            >
              Regenerar
            </button>
            <button
              type="button"
              onClick={() => handleAction("delete")}
              disabled={isBusy}
              className="inline-flex items-center gap-2 rounded-xl border border-danger/30 px-4 py-2.5 text-sm font-semibold text-danger transition hover:bg-danger/10 disabled:opacity-50"
            >
              <IconTrash className="h-4 w-4" />
              Excluir
            </button>
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-background ring-1 ring-border">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {error ? (
        <p className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <section className="panel p-5 md:p-6">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
          Receitas incluídas
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {list.recipes.map((recipe) => (
            <Link
              key={recipe.id}
              href={`/pessoal/receitas/${recipe.id}`}
              className="rounded-full border border-border bg-background px-3 py-1.5 text-sm font-medium transition hover:bg-accent-soft/40"
            >
              {recipe.title}
            </Link>
          ))}
        </div>
      </section>

      <section className="panel p-5 md:p-6">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
          Itens para comprar
        </h2>

        {list.items.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Nenhum item nesta lista.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {list.items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleToggleItem(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault()
                      handleToggleItem(item.id)
                    }
                  }}
                  className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${
                    item.checked
                      ? "border-accent/30 bg-accent-soft/20"
                      : "border-border/70 bg-background/50 hover:bg-accent-soft/20"
                  }`}
                  aria-pressed={item.checked}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                      item.checked
                        ? "border-accent bg-accent text-white"
                        : "border-border bg-surface"
                    }`}
                    aria-hidden
                  >
                    {item.checked ? <IconCheck className="h-4 w-4" /> : null}
                  </span>
                  <span
                    className={`text-sm font-medium ${
                      item.checked ? "text-muted line-through" : ""
                    }`}
                  >
                    {formatIngredientLine(item)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
