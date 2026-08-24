"use client"

import Link from "next/link"
import { FormEvent, useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { IconCheck, IconTrash } from "@/components/icons"
import { formatIngredientLine } from "@/lib/recipe-labels"
import type { RecipeShoppingList } from "@/lib/types"

type RecipeShoppingListDetailProps = {
  initialList: RecipeShoppingList
}

export const RecipeShoppingListDetail = ({ initialList }: RecipeShoppingListDetailProps) => {
  const router = useRouter()
  const [list, setList] = useState(initialList)
  const [title, setTitle] = useState(initialList.title)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extraName, setExtraName] = useState("")
  const [extraQuantity, setExtraQuantity] = useState("")
  const [extraUnit, setExtraUnit] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editQuantity, setEditQuantity] = useState("")
  const [editUnit, setEditUnit] = useState("")

  const checkedCount = list.items.filter((item) => item.checked).length
  const progress = list.items.length > 0 ? Math.round((checkedCount / list.items.length) * 100) : 0

  const persist = useCallback(
    async (body: Record<string, unknown>) => {
      const response = await fetch(`/api/proxy/recipe/shopping-list/${list.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!response.ok) throw new Error()
      const data = (await response.json()) as RecipeShoppingList
      setList(data)
      setTitle(data.title)
      return data
    },
    [list.id]
  )

  const persistItem = useCallback(
    async (itemId: string, checked: boolean) => {
      setList((current) => ({
        ...current,
        items: current.items.map((item) =>
          item.id === itemId ? { ...item, checked } : item
        ),
      }))

      try {
        await persist({ items: [{ id: itemId, checked }] })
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
    [persist]
  )

  const handleToggleItem = (itemId: string) => {
    const item = list.items.find((entry) => entry.id === itemId)
    if (!item) return
    void persistItem(itemId, !item.checked)
  }

  const handleRename = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return
    setIsBusy(true)
    setError(null)
    try {
      await persist({ title: title.trim() })
    } catch {
      setError("Não foi possível renomear a lista")
    } finally {
      setIsBusy(false)
    }
  }

  const handleAddExtra = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!extraName.trim()) return
    setIsBusy(true)
    setError(null)
    try {
      await persist({
        items: [
          {
            name: extraName.trim(),
            quantity: extraQuantity.trim() || null,
            unit: extraUnit.trim() || null,
          },
        ],
      })
      setExtraName("")
      setExtraQuantity("")
      setExtraUnit("")
    } catch {
      setError("Não foi possível adicionar o item")
    } finally {
      setIsBusy(false)
    }
  }

  const handleSaveEdit = async (itemId: string) => {
    setIsBusy(true)
    setError(null)
    try {
      await persist({
        items: [
          {
            id: itemId,
            name: editName.trim(),
            quantity: editQuantity.trim() || null,
            unit: editUnit.trim() || null,
          },
        ],
      })
      setEditingId(null)
    } catch {
      setError("Não foi possível editar o item")
    } finally {
      setIsBusy(false)
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    setIsBusy(true)
    setError(null)
    try {
      await persist({ deleteItemIds: [itemId] })
    } catch {
      setError("Não foi possível remover o item")
    } finally {
      setIsBusy(false)
    }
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

      if (action === "regenerate") {
        const confirmed = window.confirm(
          "Atualizar os itens das receitas? Itens extras que você adicionou na mão serão mantidos."
        )
        if (!confirmed) {
          setIsBusy(false)
          return
        }
      }

      const endpoint =
        action === "regenerate"
          ? `/api/proxy/recipe/shopping-list/${list.id}/regenerate`
          : `/api/proxy/recipe/shopping-list/${list.id}/reset-checks`

      const response = await fetch(endpoint, { method: "POST" })
      if (!response.ok) throw new Error()
      const data = (await response.json()) as RecipeShoppingList
      setList(data)
      setTitle(data.title)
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

        <form onSubmit={handleRename} className="mt-4 flex flex-wrap items-end gap-2">
          <label className="min-w-0 flex-1 space-y-1.5">
            <span className="text-sm font-medium">Nome da lista</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none ring-accent focus:ring-2"
              aria-label="Nome da lista"
            />
          </label>
          <button
            type="submit"
            disabled={isBusy}
            className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
          >
            Salvar nome
          </button>
        </form>

        <p className="mt-3 text-sm text-muted">
          {checkedCount} de {list.items.length} itens marcados
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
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
            Regenerar receitas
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

        <form onSubmit={handleAddExtra} className="mt-4 grid gap-2 sm:grid-cols-12">
          <input
            value={extraQuantity}
            onChange={(event) => setExtraQuantity(event.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm sm:col-span-2"
            placeholder="Qtd"
            aria-label="Quantidade do item extra"
          />
          <input
            value={extraUnit}
            onChange={(event) => setExtraUnit(event.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm sm:col-span-2"
            placeholder="Un."
            aria-label="Unidade do item extra"
          />
          <input
            value={extraName}
            onChange={(event) => setExtraName(event.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm sm:col-span-6"
            placeholder="Item extra — ex.: saco de lixo"
            aria-label="Nome do item extra"
          />
          <button
            type="submit"
            disabled={isBusy}
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2"
          >
            Adicionar
          </button>
        </form>

        {list.items.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Nenhum item nesta lista.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {list.items.map((item) => {
              const isManual = item.sourceRecipeIds.length === 0
              return (
              <li key={item.id} className="rounded-2xl border border-border/70 bg-background/50 p-3">
                {editingId === item.id ? (
                  <div className="space-y-2">
                    <div className="grid gap-2 sm:grid-cols-12">
                      <input
                        value={editQuantity}
                        onChange={(event) => setEditQuantity(event.target.value)}
                        className="rounded-xl border border-border px-3 py-2 text-sm sm:col-span-2"
                        aria-label="Quantidade"
                      />
                      <input
                        value={editUnit}
                        onChange={(event) => setEditUnit(event.target.value)}
                        className="rounded-xl border border-border px-3 py-2 text-sm sm:col-span-2"
                        aria-label="Unidade"
                      />
                      <input
                        value={editName}
                        onChange={(event) => setEditName(event.target.value)}
                        className="rounded-xl border border-border px-3 py-2 text-sm sm:col-span-8"
                        aria-label="Nome do item"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item.id)}
                        className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        Salvar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleItem(item.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault()
                          handleToggleItem(item.id)
                        }
                      }}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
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
                      <span className="min-w-0">
                        <span
                          className={`block text-sm font-medium ${
                            item.checked ? "text-muted line-through" : ""
                          }`}
                        >
                          {formatIngredientLine(item)}
                        </span>
                        {isManual ? (
                          <span className="mt-1 inline-block text-xs text-muted">Item extra</span>
                        ) : null}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id)
                        setEditName(item.name)
                        setEditQuantity(item.quantity ?? "")
                        setEditUnit(item.unit ?? "")
                      }}
                      className="rounded-lg border border-border px-2 py-1 text-xs font-semibold"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-danger"
                      aria-label={`Remover ${item.name}`}
                    >
                      <IconTrash className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </li>
            )})}
          </ul>
        )}
      </section>
    </div>
  )
}
