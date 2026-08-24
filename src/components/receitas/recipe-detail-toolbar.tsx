"use client"

import Link from "next/link"
import { useState } from "react"
import { RecipeAddToListDialog } from "@/components/receitas/recipe-add-to-list-dialog"
import { RecipePrintButton } from "@/components/receitas/recipe-print-button"
import type { Recipe } from "@/lib/types"

type RecipeDetailToolbarProps = {
  recipe: Recipe
  hasActiveSession: boolean
  className?: string
  variant?: "hero" | "plain"
}

export const RecipeDetailToolbar = ({
  recipe,
  hasActiveSession,
  className,
  variant = "hero",
}: RecipeDetailToolbarProps) => {
  const [listOpen, setListOpen] = useState(false)
  const secondaryClass =
    variant === "hero"
      ? "inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold backdrop-blur-sm transition hover:bg-white/15"
      : "inline-flex items-center justify-center rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40"
  const primaryClass =
    "inline-flex items-center justify-center rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"

  return (
    <>
      <div className={className ?? "flex flex-wrap gap-2"}>
        <Link href={`/pessoal/receitas/${recipe.id}/preparar`} className={primaryClass}>
          {hasActiveSession ? "Continuar preparo" : "Iniciar preparo"}
        </Link>
        <button
          type="button"
          onClick={() => setListOpen(true)}
          className={secondaryClass}
        >
          Adicionar à lista
        </button>
        <Link href={`/pessoal/receitas/${recipe.id}/editar`} className={secondaryClass}>
          Editar
        </Link>
        <RecipePrintButton className={secondaryClass} />
      </div>
      <RecipeAddToListDialog
        recipeId={recipe.id}
        recipeTitle={recipe.title}
        open={listOpen}
        onClose={() => setListOpen(false)}
      />
    </>
  )
}
