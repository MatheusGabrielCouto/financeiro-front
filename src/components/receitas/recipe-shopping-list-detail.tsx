"use client"

import Link from "next/link"
import { FormEvent, useCallback, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { IconCheck, IconChevron, IconClose, IconEdit, IconTrash } from "@/components/icons"
import { RecipeSectionCard } from "@/components/receitas/recipe-layout"
import { formatIngredientLine } from "@/lib/recipe-labels"
import type { RecipeShoppingList, RecipeShoppingListItem } from "@/lib/types"

type RecipeShoppingListDetailProps = {
  initialList: RecipeShoppingList
}

const actionBtn =
  "inline-flex w-full items-center justify-center rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold transition hover:bg-accent-soft/40 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:py-2.5"

const itemIconBtn =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition disabled:cursor-not-allowed disabled:opacity-50"

const ShoppingListItemRow = ({
  item,
  isBusy,
  editingId,
  editName,
  editQuantity,
  editUnit,
  onToggle,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onEditNameChange,
  onEditQuantityChange,
  onEditUnitChange,
}: {
  item: RecipeShoppingListItem
  isBusy: boolean
  editingId: string | null
  editName: string
  editQuantity: string
  editUnit: string
  onToggle: (id: string) => void
  onStartEdit: (item: RecipeShoppingListItem) => void
  onSaveEdit: (id: string) => void
  onCancelEdit: () => void
  onDelete: (id: string) => void
  onEditNameChange: (value: string) => void
  onEditQuantityChange: (value: string) => void
  onEditUnitChange: (value: string) => void
}) => {
  const isManual = item.sourceRecipeIds.length === 0
  const isEditing = editingId === item.id

  if (isEditing) {
    return (
      <li className="recipe-section-card space-y-4 p-4 ring-2 ring-accent/20">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Editar item</p>
          <button
            type="button"
            onClick={onCancelEdit}
            className={`${itemIconBtn} border-border/80 bg-background text-muted hover:bg-accent-soft/40 hover:text-foreground`}
            aria-label="Cancelar edição"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Nome</span>
            <input
              value={editName}
              onChange={(event) => onEditNameChange(event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none ring-accent focus:ring-2"
              placeholder="Nome do item"
              aria-label="Nome do item"
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Qtd</span>
              <input
                value={editQuantity}
                onChange={(event) => onEditQuantityChange(event.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none ring-accent focus:ring-2"
                placeholder="Ex.: 2"
                aria-label="Quantidade"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">Unidade</span>
              <input
                value={editUnit}
                onChange={(event) => onEditUnitChange(event.target.value)}
                className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none ring-accent focus:ring-2"
                placeholder="Ex.: kg"
                aria-label="Unidade"
              />
            </label>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-accent-soft/40 sm:flex-none sm:px-5 sm:py-2.5"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSaveEdit(item.id)}
            disabled={isBusy || !editName.trim()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50 sm:flex-none sm:px-5 sm:py-2.5"
          >
            <IconCheck className="h-4 w-4 shrink-0" aria-hidden />
            Salvar
          </button>
        </div>
      </li>
    )
  }

  const handleDeleteClick = () => {
    const confirmed = window.confirm(`Remover "${item.name}" da lista?`)
    if (!confirmed) return
    onDelete(item.id)
  }

  return (
    <li>
      <div
        className={`rounded-2xl border transition ${
          item.checked
            ? "border-border/50 bg-background/30"
            : "border-border/70 bg-surface"
        }`}
      >
        <div className="flex items-start gap-2 p-2 sm:p-2.5">
          <button
            type="button"
            onClick={() => onToggle(item.id)}
            className="flex min-w-0 flex-1 items-start gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-accent-soft/20 sm:px-3 sm:py-2.5"
            aria-pressed={item.checked}
            aria-label={`${item.checked ? "Desmarcar" : "Marcar"} ${item.name}`}
            tabIndex={0}
          >
            <span
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border-2 transition ${
                item.checked
                  ? "border-accent bg-accent text-white"
                  : "border-border bg-background"
              }`}
              aria-hidden
            >
              {item.checked ? <IconCheck className="h-4 w-4" /> : null}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={`block text-[0.9375rem] font-medium leading-snug sm:text-base ${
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

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => onStartEdit(item)}
              disabled={isBusy}
              className={`${itemIconBtn} border-border/80 bg-background text-muted hover:border-accent/30 hover:bg-accent-soft/40 hover:text-accent`}
              aria-label={`Editar ${item.name}`}
              title="Editar"
            >
              <IconEdit className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleDeleteClick}
              disabled={isBusy}
              className={`${itemIconBtn} border-danger/20 bg-danger/5 text-danger hover:border-danger/35 hover:bg-danger/10`}
              aria-label={`Remover ${item.name}`}
              title="Excluir"
            >
              <IconTrash className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}

export const RecipeShoppingListDetail = ({ initialList }: RecipeShoppingListDetailProps) => {
  const router = useRouter()
  const [list, setList] = useState(initialList)
  const [title, setTitle] = useState(initialList.title)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showChecked, setShowChecked] = useState(false)
  const [showManage, setShowManage] = useState(false)
  const [extraName, setExtraName] = useState("")
  const [extraQuantity, setExtraQuantity] = useState("")
  const [extraUnit, setExtraUnit] = useState("")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState("")
  const [editQuantity, setEditQuantity] = useState("")
  const [editUnit, setEditUnit] = useState("")

  const checkedCount = list.items.filter((item) => item.checked).length
  const progress = list.items.length > 0 ? Math.round((checkedCount / list.items.length) * 100) : 0
  const pendingItems = useMemo(
    () => list.items.filter((item) => !item.checked),
    [list.items]
  )
  const checkedItems = useMemo(
    () => list.items.filter((item) => item.checked),
    [list.items]
  )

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

  const itemRowProps = {
    isBusy,
    editingId,
    editName,
    editQuantity,
    editUnit,
    onToggle: handleToggleItem,
    onStartEdit: (item: RecipeShoppingListItem) => {
      setEditingId(item.id)
      setEditName(item.name)
      setEditQuantity(item.quantity ?? "")
      setEditUnit(item.unit ?? "")
    },
    onSaveEdit: handleSaveEdit,
    onCancelEdit: () => setEditingId(null),
    onDelete: handleDeleteItem,
    onEditNameChange: setEditName,
    onEditQuantityChange: setEditQuantity,
    onEditUnitChange: setEditUnit,
  }

  return (
    <div className="space-y-4 pb-8 sm:space-y-5">
      <section className="recipe-hero overflow-hidden rounded-3xl border border-border/60">
        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <Link
              href="/pessoal/receitas/listas"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/80 bg-background transition hover:bg-accent-soft/40"
              aria-label="Voltar às listas"
              tabIndex={0}
            >
              <IconChevron className="h-4 w-4 rotate-180" aria-hidden />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-accent">
                Lista de compras
              </p>
              <h1 className="truncate font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight sm:text-2xl">
                {list.title}
              </h1>
            </div>
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-accent-soft/50 text-accent">
              <span className="text-lg font-bold leading-none">{progress}%</span>
              <span className="mt-0.5 text-[0.625rem] font-semibold uppercase">Feito</span>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted">
                {checkedCount} de {list.items.length} itens
              </span>
              <span className="font-semibold text-accent">
                {pendingItems.length} faltando
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-background ring-1 ring-border/80">
              <div
                className="h-full rounded-full bg-accent transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <RecipeSectionCard className="space-y-3">
        <form onSubmit={handleRename} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Renomear
            </span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none ring-accent focus:ring-2"
              aria-label="Nome da lista"
            />
          </label>
          <button
            type="submit"
            disabled={isBusy}
            className={`${actionBtn} sm:shrink-0`}
          >
            Salvar nome
          </button>
        </form>
      </RecipeSectionCard>

      {error ? (
        <p className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      {list.recipes.length > 0 ? (
        <RecipeSectionCard className="space-y-3">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
            Receitas
          </p>
          <div className="recipe-chip-scroll">
            {list.recipes.map((recipe) => (
              <Link
                key={recipe.id}
                href={`/pessoal/receitas/${recipe.id}`}
                className="shrink-0 rounded-full border border-border/80 bg-background px-3.5 py-2 text-sm font-semibold transition hover:bg-accent-soft/40"
              >
                {recipe.title}
              </Link>
            ))}
          </div>
        </RecipeSectionCard>
      ) : null}

      <RecipeSectionCard className="space-y-4">
        <div>
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
            Adicionar
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
            Item extra
          </h2>
        </div>

        <form onSubmit={handleAddExtra} className="space-y-2">
          <div className="grid grid-cols-4 gap-2">
            <input
              value={extraQuantity}
              onChange={(event) => setExtraQuantity(event.target.value)}
              className="col-span-1 rounded-xl border border-border bg-background px-3 py-3 text-sm"
              placeholder="Qtd"
              aria-label="Quantidade do item extra"
            />
            <input
              value={extraUnit}
              onChange={(event) => setExtraUnit(event.target.value)}
              className="col-span-1 rounded-xl border border-border bg-background px-3 py-3 text-sm"
              placeholder="Un."
              aria-label="Unidade do item extra"
            />
            <input
              value={extraName}
              onChange={(event) => setExtraName(event.target.value)}
              className="col-span-4 rounded-xl border border-border bg-background px-3 py-3 text-sm sm:col-span-2"
              placeholder="Nome do item — ex.: saco de lixo"
              aria-label="Nome do item extra"
            />
          </div>
          <button
            type="submit"
            disabled={isBusy || !extraName.trim()}
            className="inline-flex w-full items-center justify-center rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50"
          >
            Adicionar à lista
          </button>
        </form>
      </RecipeSectionCard>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3 px-0.5">
          <div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Mercado
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
              {pendingItems.length > 0
                ? `${pendingItems.length} item${pendingItems.length === 1 ? "" : "s"} para comprar`
                : "Tudo marcado!"}
            </h2>
          </div>
        </div>

        {list.items.length === 0 ? (
          <div className="recipe-section-card border-dashed px-4 py-12 text-center">
            <p className="text-sm text-muted">Nenhum item nesta lista.</p>
          </div>
        ) : (
          <>
            {pendingItems.length > 0 ? (
              <ul className="space-y-2">
                {pendingItems.map((item) => (
                  <ShoppingListItemRow key={item.id} item={item} {...itemRowProps} />
                ))}
              </ul>
            ) : (
              <div className="recipe-section-card border-emerald-500/30 bg-emerald-500/5 px-4 py-6 text-center">
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                  Lista completa — boas compras!
                </p>
              </div>
            )}

            {checkedItems.length > 0 ? (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowChecked((current) => !current)}
                  className="flex w-full items-center justify-between rounded-2xl border border-border/70 bg-background/50 px-4 py-3 text-sm font-semibold transition hover:bg-accent-soft/30"
                  aria-expanded={showChecked}
                >
                  <span>
                    No carrinho · {checkedItems.length} item{checkedItems.length === 1 ? "" : "s"}
                  </span>
                  <IconChevron
                    className={`h-4 w-4 text-muted transition-transform ${showChecked ? "-rotate-90" : "rotate-90"}`}
                    aria-hidden
                  />
                </button>

                {showChecked ? (
                  <ul className="mt-2 space-y-2">
                    {checkedItems.map((item) => (
                      <ShoppingListItemRow key={item.id} item={item} {...itemRowProps} />
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}
          </>
        )}
      </section>

      <RecipeSectionCard className="space-y-3">
        <button
          type="button"
          onClick={() => setShowManage((current) => !current)}
          className="flex w-full items-center justify-between text-left"
          aria-expanded={showManage}
        >
          <div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Opções
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
              Gerenciar lista
            </h2>
          </div>
          <IconChevron
            className={`h-4 w-4 shrink-0 text-muted transition-transform ${showManage ? "-rotate-90" : "rotate-90"}`}
            aria-hidden
          />
        </button>

        {showManage ? (
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={() => handleAction("reset")}
              disabled={isBusy}
              className={actionBtn}
            >
              Resetar checks
            </button>
            <button
              type="button"
              onClick={() => handleAction("regenerate")}
              disabled={isBusy}
              className={actionBtn}
            >
              Regenerar receitas
            </button>
            <button
              type="button"
              onClick={() => handleAction("delete")}
              disabled={isBusy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm font-semibold text-danger transition hover:bg-danger/10 disabled:opacity-60 sm:w-auto sm:py-2.5"
            >
              <IconTrash className="h-4 w-4 shrink-0" aria-hidden />
              Excluir lista
            </button>
          </div>
        ) : null}
      </RecipeSectionCard>
    </div>
  )
}
