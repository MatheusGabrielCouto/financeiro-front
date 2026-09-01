"use client"

import Link from "next/link"
import type { RecipeShoppingListSummary } from "@/lib/types"

type RecipeShoppingListCardProps = {
  list: RecipeShoppingListSummary
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
  })

export const RecipeShoppingListCard = ({ list }: RecipeShoppingListCardProps) => {
  const progress =
    list.itemCount > 0 ? Math.round((list.checkedCount / list.itemCount) * 100) : 0
  const isComplete = list.itemCount > 0 && list.checkedCount >= list.itemCount
  const pending = list.itemCount - list.checkedCount

  return (
    <Link
      href={`/pessoal/receitas/listas/${list.id}`}
      className={`recipe-card-hover interactive-lift flex h-full flex-col overflow-hidden rounded-3xl border bg-surface transition ${
        isComplete ? "border-emerald-500/30" : "border-border/60"
      }`}
    >
      <div className="border-b border-border/60 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
              {isComplete ? "Concluída" : pending === 0 ? "Lista vazia" : `${pending} pendente${pending === 1 ? "" : "s"}`}
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold leading-snug tracking-tight">
              {list.title}
            </h3>
            <p className="mt-1 text-xs text-muted">Atualizada {formatDate(list.updatedAt)}</p>
          </div>

          <div
            className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl text-xs font-bold ${
              isComplete
                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                : "bg-accent-soft/50 text-accent"
            }`}
            aria-hidden
          >
            <span className="text-base leading-none">{progress}%</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="recipe-chip-scroll">
          {list.recipes.slice(0, 4).map((recipe) => (
            <span
              key={recipe.id}
              className="shrink-0 max-w-[9rem] truncate rounded-full border border-border/80 bg-background px-3 py-1 text-xs font-medium"
            >
              {recipe.title}
            </span>
          ))}
          {list.recipes.length > 4 ? (
            <span className="shrink-0 rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted">
              +{list.recipes.length - 4}
            </span>
          ) : null}
        </div>

        <div className="mt-auto pt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-muted">
              {list.recipeCount} receita{list.recipeCount === 1 ? "" : "s"}
            </span>
            <span className="font-semibold">
              {list.checkedCount}/{list.itemCount} itens
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-background ring-1 ring-border/80">
            <div
              className={`h-full rounded-full transition-all ${isComplete ? "bg-emerald-500" : "bg-accent"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </Link>
  )
}
