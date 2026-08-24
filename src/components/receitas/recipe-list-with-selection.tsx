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
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!selectionMode ? (
          <button
            type="button"
            onClick={handleEnterSelectionMode}
            className="interactive-lift inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40"
          >
            <IconCheck className="h-4 w-4" />
            Montar lista
          </button>
        ) : (
          <p className="text-sm font-semibold text-accent">
            Selecione as receitas para a lista de compras
          </p>
        )}

        <Link
          href="/pessoal/receitas/listas"
          className="text-sm font-semibold text-accent hover:underline"
        >
          Ver listas salvas
        </Link>
      </div>

      {recipes.length === 0 ? (
        <div className="panel-soft rounded-2xl border border-dashed border-border px-6 py-16 text-center">
          <IconRecipe className="mx-auto h-10 w-10 text-muted" />
          <p className="mt-4 font-medium">
            {hasFilters ? "Nenhuma receita corresponde aos filtros" : "Nenhuma receita encontrada"}
          </p>
          <p className="mt-2 text-sm text-muted">
            {hasFilters
              ? "Tente outro termo ou limpe os filtros para ver todas as receitas."
              : "Comece cadastrando sua primeira receita ou importe um lote inicial."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {hasFilters ? (
              <Link
                href="/pessoal/receitas"
                className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-accent-soft/40"
              >
                Limpar filtros
              </Link>
            ) : null}
            <Link
              href="/pessoal/receitas/importar"
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-accent-soft/40"
            >
              Importar lote
            </Link>
            <Link
              href="/pessoal/receitas/nova"
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Criar receita
            </Link>
            <Link
              href="/pessoal/receitas?select=1"
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:bg-accent-soft/40"
            >
              Montar lista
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

      {selectionMode ? <div className="h-20" aria-hidden /> : null}
    </>
  )
}
