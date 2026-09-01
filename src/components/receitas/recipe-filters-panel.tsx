"use client"

import Link from "next/link"
import { useEffect, useId, useMemo, useState, type KeyboardEvent } from "react"
import { useSearchParams } from "next/navigation"
import { IconChevron } from "@/components/icons"
import { RecipeAdvancedFilters } from "@/components/receitas/recipe-advanced-filters"
import { RecipeCategoryChips } from "@/components/receitas/recipe-category-chips"
import { RecipeCategoryManager } from "@/components/receitas/recipe-category-manager"
import {
  countActiveRecipeFilters,
  getActiveRecipeFilterChips,
  hasRecipeAdvancedFilters,
  type RecipeFilterState,
} from "@/lib/recipe-filters"
import type { RecipeCategory } from "@/lib/types"

const STORAGE_KEY = "recipe-filters-expanded"

type RecipeFiltersPanelProps = {
  categories: RecipeCategory[]
  activeCategoryId?: string
  favoritesOnly: boolean
  uncategorized: boolean
  archivedOnly?: boolean
  archivedCount?: number
  activeCategoryName?: string | null
  filters: RecipeFilterState
  counts: {
    difficulty: Record<"EASY" | "MEDIUM" | "HARD", number>
    maxTime: Record<"15" | "30" | "60", number>
    cooked: Record<"1" | "0", number>
    uncategorized: number
  }
  totalCount: number
  favoriteCount: number
  searchQuery?: string
}

export const RecipeFiltersPanel = ({
  categories,
  activeCategoryId,
  favoritesOnly,
  uncategorized,
  archivedOnly = false,
  archivedCount = 0,
  activeCategoryName,
  filters,
  counts,
  totalCount,
  favoriteCount,
  searchQuery,
}: RecipeFiltersPanelProps) => {
  const panelId = useId()
  const searchParams = useSearchParams()
  const filterParams = {
    categoryId: activeCategoryId,
    uncategorized: uncategorized ? "1" : undefined,
    archived: archivedOnly ? "1" : undefined,
    difficulty: filters.difficulty === "all" ? undefined : filters.difficulty,
    maxTime: filters.maxTime === "all" ? undefined : filters.maxTime,
    cooked: filters.cooked === "all" ? undefined : filters.cooked,
    sort: filters.sort === "recent" ? undefined : filters.sort,
  }
  const activeChips = getActiveRecipeFilterChips(
    filterParams,
    favoritesOnly,
    filters,
    activeCategoryName
  )
  const activeFilterCount = countActiveRecipeFilters(
    filterParams,
    favoritesOnly,
    filters,
    activeCategoryName
  )
  const hasAdvanced = hasRecipeAdvancedFilters(filters)

  const clearAdvancedHref = useMemo(() => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete("difficulty")
    params.delete("maxTime")
    params.delete("cooked")
    params.delete("uncategorized")
    params.delete("sort")
    const query = params.toString()
    return query ? `/pessoal/receitas?${query}` : "/pessoal/receitas"
  }, [searchParams])

  const [expanded, setExpanded] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setHydrated(true)
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === "true" || stored === "false") {
      setExpanded(stored === "true")
      return
    }
    setExpanded(activeFilterCount > 0 && hasAdvanced)
  }, [activeFilterCount, hasAdvanced])

  const handleToggle = () => {
    setExpanded((current) => {
      const next = !current
      window.localStorage.setItem(STORAGE_KEY, String(next))
      return next
    })
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      handleToggle()
    }
  }

  return (
    <div className="space-y-3">
      <RecipeCategoryChips
        categories={categories}
        activeCategoryId={activeCategoryId}
        favoritesOnly={favoritesOnly}
        uncategorized={uncategorized}
        archivedOnly={archivedOnly}
        archivedCount={archivedCount}
        totalCount={totalCount}
        favoriteCount={favoriteCount}
      />

      <div className="recipe-section-card overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
          <button
            type="button"
            onClick={handleToggle}
            onKeyDown={handleKeyDown}
            aria-expanded={expanded}
            aria-controls={panelId}
            className="inline-flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1 py-1 text-left transition hover:bg-accent-soft/30"
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-background transition ${
                expanded ? "bg-accent-soft/40 text-accent" : "text-muted"
              }`}
            >
              <IconChevron
                className={`h-4 w-4 transition-transform ${expanded ? "-rotate-90" : "rotate-90"}`}
              />
            </span>

            <span className="min-w-0">
              <span className="block text-sm font-semibold">Mais filtros</span>
              <span className="block text-xs text-muted">
                {expanded
                  ? "Dificuldade, tempo e ordenação"
                  : hasAdvanced
                    ? "Filtros avançados ativos"
                    : "Toque para refinar"}
              </span>
            </span>

            {hasAdvanced ? (
              <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[0.6875rem] font-semibold text-white">
                {activeFilterCount}
              </span>
            ) : null}
          </button>

          {hasAdvanced && hydrated && !expanded ? (
            <Link
              href={clearAdvancedHref}
              className="shrink-0 text-xs font-semibold text-accent hover:underline sm:text-sm"
              onClick={(event) => event.stopPropagation()}
            >
              Limpar
            </Link>
          ) : null}
        </div>

        {!expanded && activeChips.length > 0 ? (
          <div className="recipe-chip-scroll border-t border-border/60 px-3 py-2.5 sm:px-4">
            {activeChips.map((chip) => (
              <span
                key={chip.id}
                className="shrink-0 rounded-full border border-accent/25 bg-accent-soft/35 px-3 py-1 text-xs font-semibold text-accent"
              >
                {chip.label}
              </span>
            ))}
            {searchQuery ? (
              <span className="shrink-0 rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted">
                “{searchQuery}”
              </span>
            ) : null}
          </div>
        ) : null}

        <div
          id={panelId}
          hidden={!expanded}
          className={`border-t border-border/60 ${expanded ? "block" : "hidden"}`}
        >
          <div className="space-y-4 p-3 sm:p-4">
            <RecipeCategoryManager categories={categories} variant="dialog" />
            <RecipeAdvancedFilters
              activeDifficulty={filters.difficulty}
              activeMaxTime={filters.maxTime}
              activeCooked={filters.cooked}
              uncategorized={uncategorized}
              activeSort={filters.sort}
              counts={counts}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
