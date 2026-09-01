"use client"

import Link from "next/link"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { IconCheck, IconRecipe } from "@/components/icons"
import { RecipeCard } from "@/components/receitas/recipe-card"
import { RecipeGroupedList } from "@/components/receitas/recipe-grouped-list"
import { RecipeSelectionBar } from "@/components/receitas/recipe-selection-bar"
import { RecipeShoppingListDialog } from "@/components/receitas/recipe-shopping-list-dialog"
import type { RecipeCategory, RecipeListItem } from "@/lib/types"

type RecipeListWithSelectionProps = {
  recipes: RecipeListItem[]
  categories: RecipeCategory[]
  showGrouped: boolean
  hasFilters: boolean
  initialSelectMode?: boolean
  initialSelectedId?: string
}

const actionBtn =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold transition hover:bg-accent-soft/40 sm:w-auto sm:py-2.5"

const primaryBtn =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover sm:w-auto sm:py-2.5"

export const RecipeListWithSelection = ({
  recipes,
  categories,
  showGrouped,
  hasFilters,
  initialSelectMode = false,
  initialSelectedId,
}: RecipeListWithSelectionProps) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectionMode, setSelectionMode] = useState(initialSelectMode)
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialSelectedId ? [initialSelectedId] : []
  )
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (initialSelectMode) {
      setSelectionMode(true)
    }
    if (initialSelectedId) {
      setSelectedIds((current) =>
        current.includes(initialSelectedId) ? current : [...current, initialSelectedId]
      )
    }
  }, [initialSelectMode, initialSelectedId])

  const selectedCount = selectedIds.length

  const clearSelectionParams = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("select")
    params.delete("add")
    const query = params.toString()
    router.replace(query ? `/pessoal/receitas?${query}` : "/pessoal/receitas")
  }, [router, searchParams])

  const handleEnterSelectionMode = () => {
    setSelectionMode(true)
    setSelectedIds([])
  }

  const handleCancelSelection = () => {
    setSelectionMode(false)
    setSelectedIds([])
    setDialogOpen(false)
    clearSelectionParams()
  }

  const handleToggleSelect = (recipeId: string) => {
    setSelectedIds((current) =>
      current.includes(recipeId)
        ? current.filter((id) => id !== recipeId)
        : [...current, recipeId]
    )
  }

  const handleGenerate = () => {
    if (selectedCount === 0) return
    setDialogOpen(true)
  }

  const selectionProps = useMemo(
    () =>
      selectionMode
        ? {
            selectionMode: true as const,
            selectedIds,
            onToggleSelect: handleToggleSelect,
          }
        : undefined,
    [selectionMode, selectedIds]
  )

  return (
    <>
      <section className="recipe-section-card p-3 sm:p-4">
        {!selectionMode ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={handleEnterSelectionMode}
              className={`${actionBtn} interactive-lift`}
            >
              <IconCheck className="h-4 w-4 shrink-0" aria-hidden />
              Montar lista de compras
            </button>
            <Link href="/pessoal/receitas/listas" className={`${actionBtn} sm:min-w-[10rem]`}>
              Ver listas salvas
            </Link>
          </div>
        ) : (
          <p className="px-1 text-sm font-semibold text-accent">
            Toque nas receitas para selecionar
          </p>
        )}
      </section>

      {recipes.length === 0 ? (
        <div className="recipe-section-card border-dashed px-6 py-16 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft/40 text-accent">
            <IconRecipe className="h-7 w-7" />
          </span>
          <p className="mt-4 font-medium">
            {hasFilters ? "Nenhuma receita corresponde aos filtros" : "Seu livro está vazio"}
          </p>
          <p className="mt-2 text-sm text-muted">
            {hasFilters
              ? "Tente outro termo ou limpe os filtros."
              : "Cadastre sua primeira receita ou importe um lote inicial."}
          </p>
          <div className="mx-auto mt-6 flex max-w-sm flex-col gap-2 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center">
            {hasFilters ? (
              <Link href="/pessoal/receitas" className={actionBtn}>
                Limpar filtros
              </Link>
            ) : null}
            <Link href="/pessoal/receitas/importar" className={actionBtn}>
              Importar lote
            </Link>
            <Link href="/pessoal/receitas/nova" className={primaryBtn}>
              Criar receita
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {hasFilters ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">
                {recipes.length} receita{recipes.length === 1 ? "" : "s"} encontrada
                {recipes.length === 1 ? "" : "s"}
              </p>
              <Link
                href="/pessoal/receitas"
                className="text-sm font-semibold text-accent hover:underline"
              >
                Limpar filtros
              </Link>
            </div>
          ) : null}

          {showGrouped ? (
            <RecipeGroupedList
              categories={categories}
              recipes={recipes}
              selection={selectionProps}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  selectionMode={selectionProps?.selectionMode}
                  selected={selectionProps?.selectedIds.includes(recipe.id)}
                  onToggleSelect={selectionProps?.onToggleSelect}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {selectionMode ? (
        <RecipeSelectionBar
          selectedCount={selectedCount}
          onGenerate={handleGenerate}
          onCancel={handleCancelSelection}
        />
      ) : null}

      <RecipeShoppingListDialog
        open={dialogOpen}
        recipeIds={selectedIds}
        onClose={() => setDialogOpen(false)}
      />

      {selectionMode ? <div className="h-24 sm:h-20" aria-hidden /> : null}
    </>
  )
}
