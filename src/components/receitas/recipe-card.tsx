import Link from "next/link"
import Image from "next/image"
import type { KeyboardEvent } from "react"
import { IconFlame } from "@/components/icons"
import { RecipeFavoriteButton } from "@/components/receitas/recipe-favorite-button"
import type { RecipeListItem } from "@/lib/types"
import {
  formatRecipeDuration,
  RECIPE_DIFFICULTY_LABELS,
} from "@/lib/recipe-labels"
import { getRecipeCategoryVisual } from "@/lib/recipe-colors"

type RecipeCardProps = {
  recipe: RecipeListItem
  selectionMode?: boolean
  selected?: boolean
  onToggleSelect?: (recipeId: string) => void
}

const DIFFICULTY_STYLES = {
  EASY: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  MEDIUM: "bg-background text-muted ring-1 ring-border",
  HARD: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
} as const

export const RecipeCard = ({
  recipe,
  selectionMode = false,
  selected = false,
  onToggleSelect,
}: RecipeCardProps) => {
  const duration = formatRecipeDuration(recipe.prepMinutes, recipe.cookMinutes)
  const visual = getRecipeCategoryVisual(recipe.category?.color ?? "violet")

  const handleCardClick = () => {
    if (!selectionMode || !onToggleSelect) return
    onToggleSelect(recipe.id)
  }

  const handleCardKeyDown = (event: KeyboardEvent) => {
    if (!selectionMode || !onToggleSelect) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      onToggleSelect(recipe.id)
    }
  }

  const imageBlock = (
    <div className="relative aspect-[5/4] overflow-hidden bg-slate-100 dark:bg-slate-800 sm:aspect-[4/3]">
      {recipe.coverPhotoUrl ? (
        <Image
          src={recipe.coverPhotoUrl}
          alt={recipe.title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          unoptimized
        />
      ) : (
        <div
          className={`flex h-full flex-col items-center justify-center bg-gradient-to-br ${visual.placeholder} px-6 text-center`}
        >
          <span className="text-5xl sm:text-6xl" aria-hidden>
            {recipe.category?.emoji ?? "🍽️"}
          </span>
        </div>
      )}

      <div className="recipe-card-overlay pointer-events-none absolute inset-0" aria-hidden />

      {selectionMode ? (
        <span
          className={`absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-xl border-2 text-sm font-bold transition ${
            selected
              ? "border-accent bg-accent text-white"
              : "border-white/80 bg-black/35 text-white backdrop-blur-sm"
          }`}
          aria-hidden
        >
          {selected ? "✓" : ""}
        </span>
      ) : (
        <RecipeFavoriteButton
          recipeId={recipe.id}
          isFavorite={recipe.isFavorite}
          variant="card"
          className="absolute right-3 top-3 z-10"
        />
      )}

      {recipe.category ? (
        <span className="absolute left-3 top-3 z-10 max-w-[calc(100%-4rem)] truncate rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {recipe.category.emoji} {recipe.category.name}
        </span>
      ) : null}

      {!selectionMode ? (
        <div className="absolute inset-x-0 bottom-0 z-10 p-3 pt-10">
          <h3 className="font-[family-name:var(--font-display)] text-base font-semibold leading-snug tracking-tight text-white sm:text-lg">
            {recipe.isFavorite ? (
              <span className="mr-1 text-amber-300" aria-hidden>
                ★
              </span>
            ) : null}
            {recipe.title}
          </h3>
        </div>
      ) : null}
    </div>
  )

  const metaBlock = (
    <div className="space-y-3 p-3.5 sm:p-4">
      {selectionMode ? (
        <h3 className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight">
          {recipe.title}
        </h3>
      ) : null}

      {recipe.description && selectionMode ? (
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">{recipe.description}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {duration ? (
          <span className="recipe-meta-pill py-1 text-xs">
            <span aria-hidden>⏱</span>
            {duration}
          </span>
        ) : null}
        {recipe.servings ? (
          <span className="recipe-meta-pill py-1 text-xs">
            {recipe.servings} {recipe.servings === 1 ? "porção" : "porções"}
          </span>
        ) : null}
        {recipe.difficulty ? (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${DIFFICULTY_STYLES[recipe.difficulty]}`}
          >
            {RECIPE_DIFFICULTY_LABELS[recipe.difficulty]}
          </span>
        ) : null}
        {recipe.timesCooked > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
            <IconFlame className="h-3.5 w-3.5" aria-hidden />
            {recipe.timesCooked}x
          </span>
        ) : null}
      </div>
    </div>
  )

  const cardBody = (
    <>
      {imageBlock}
      {metaBlock}
    </>
  )

  return (
    <article
      className={`recipe-card-hover group flex h-full flex-col overflow-hidden rounded-3xl border bg-surface shadow-sm transition ${
        selectionMode && selected
          ? "border-accent ring-2 ring-accent/25"
          : "border-border/60 hover:border-border"
      }`}
    >
      {selectionMode ? (
        <button
          type="button"
          onClick={handleCardClick}
          onKeyDown={handleCardKeyDown}
          className="block flex-1 text-left"
          aria-pressed={selected}
          aria-label={`${selected ? "Desmarcar" : "Selecionar"} receita ${recipe.title}`}
        >
          {cardBody}
        </button>
      ) : (
        <>
          <Link
            href={`/pessoal/receitas/${recipe.id}`}
            className="block flex-1"
            aria-label={`Abrir receita ${recipe.title}`}
            tabIndex={0}
          >
            {cardBody}
          </Link>

          <div className="mt-auto flex gap-2 border-t border-border/60 p-3">
            <Link
              href={`/pessoal/receitas/${recipe.id}`}
              className="hidden flex-1 items-center justify-center rounded-xl border border-border px-3 py-2.5 text-center text-sm font-semibold transition hover:bg-accent-soft/40 sm:inline-flex"
            >
              Ver receita
            </Link>
            <Link
              href={`/pessoal/receitas/${recipe.id}/preparar`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-3 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              <IconFlame className="h-4 w-4" aria-hidden />
              Preparar
            </Link>
          </div>
        </>
      )}
    </article>
  )
}
