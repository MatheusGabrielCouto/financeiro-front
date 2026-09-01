"use client"

import Link from "next/link"
import { IconImport, IconPlus } from "@/components/icons"
import { RecipeClearBookButton } from "@/components/receitas/recipe-clear-book-button"
import { RecipeExportButton } from "@/components/receitas/recipe-export-dialog"
import type { RecipeListQueryParams } from "@/lib/finance-api"

type RecipeBookActionsProps = {
  apiParams: RecipeListQueryParams
  recipeCount: number
  exportScopeLabel: string
  allRecipesCount: number
  variant?: "desktop" | "mobile"
}

const secondaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40"

const primaryBtn =
  "inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"

export const RecipeBookActions = ({
  apiParams,
  recipeCount,
  exportScopeLabel,
  allRecipesCount,
  variant = "desktop",
}: RecipeBookActionsProps) => {
  if (variant === "mobile") {
    return (
      <section className="recipe-section-card p-3 sm:hidden" aria-label="Ações do livro de receitas">
        <div className="grid grid-cols-2 gap-2">
          <Link href="/pessoal/receitas/listas" className={`${secondaryBtn} col-span-2 sm:col-span-1`}>
            Listas de compras
          </Link>
          <Link href="/pessoal/receitas/importar" className={secondaryBtn}>
            <IconImport className="h-4 w-4 shrink-0" aria-hidden />
            Importar
          </Link>
          <RecipeExportButton
            filters={apiParams}
            recipeCount={recipeCount}
            scopeLabel={exportScopeLabel}
            className={secondaryBtn}
          />
          <RecipeClearBookButton recipeCount={allRecipesCount} className={`${secondaryBtn} col-span-2`} />
        </div>
      </section>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href="/pessoal/receitas/nova" className={`${primaryBtn} interactive-lift`}>
        <IconPlus className="h-4 w-4 shrink-0" aria-hidden />
        Nova receita
      </Link>
      <Link href="/pessoal/receitas/listas" className={secondaryBtn}>
        Listas de compras
      </Link>
      <Link href="/pessoal/receitas/importar" className={secondaryBtn}>
        <IconImport className="h-4 w-4 shrink-0" aria-hidden />
        Importar
      </Link>
      <RecipeExportButton
        filters={apiParams}
        recipeCount={recipeCount}
        scopeLabel={exportScopeLabel}
        className={secondaryBtn}
      />
      <RecipeClearBookButton recipeCount={allRecipesCount} className={secondaryBtn} />
    </div>
  )
}
