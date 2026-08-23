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
    year: "numeric",
  })

export const RecipeShoppingListCard = ({ list }: RecipeShoppingListCardProps) => {
  const progress =
    list.itemCount > 0 ? Math.round((list.checkedCount / list.itemCount) * 100) : 0

  return (
    <Link
      href={`/pessoal/receitas/listas/${list.id}`}
      className="interactive-lift flex h-full flex-col rounded-2xl border border-border/70 bg-surface p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-[family-name:var(--font-display)] text-base font-semibold tracking-tight">
            {list.title}
          </h3>
          <p className="mt-1 text-xs text-muted">{formatDate(list.updatedAt)}</p>
        </div>
        <span className="shrink-0 rounded-full bg-accent-soft/60 px-2.5 py-1 text-xs font-semibold text-accent">
          {list.recipeCount} receita{list.recipeCount === 1 ? "" : "s"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {list.recipes.slice(0, 3).map((recipe) => (
          <span
            key={recipe.id}
            className="max-w-[10rem] truncate rounded-full border border-border bg-background px-2.5 py-1 text-xs"
          >
            {recipe.title}
          </span>
        ))}
        {list.recipes.length > 3 ? (
          <span className="rounded-full border border-border bg-background px-2.5 py-1 text-xs text-muted">
            +{list.recipes.length - 3}
          </span>
        ) : null}
      </div>

      <div className="mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-muted">Progresso</span>
          <span className="font-semibold">
            {list.checkedCount}/{list.itemCount} itens
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-background ring-1 ring-border">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </Link>
  )
}
