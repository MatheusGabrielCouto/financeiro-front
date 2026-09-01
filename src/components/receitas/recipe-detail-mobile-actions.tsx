"use client"

import Link from "next/link"
import { useState } from "react"
import { IconCheck, IconEdit, IconFlame } from "@/components/icons"
import { RecipeAddToListDialog } from "@/components/receitas/recipe-add-to-list-dialog"
import { RecipePrintButton } from "@/components/receitas/recipe-print-button"

type RecipeDetailMobileActionsProps = {
  recipeId: string
  recipeTitle: string
  hasActiveSession: boolean
}

const iconBtn =
  "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground transition hover:bg-accent-soft/40"

export const RecipeDetailMobileActions = ({
  recipeId,
  recipeTitle,
  hasActiveSession,
}: RecipeDetailMobileActionsProps) => {
  const [listOpen, setListOpen] = useState(false)

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85 xl:hidden">
        <div className="recipe-safe-bottom mx-auto max-w-lg px-4 pt-3">
          <div className="flex items-center gap-2">
            <Link
              href={`/pessoal/receitas/${recipeId}/editar`}
              className={iconBtn}
              aria-label="Editar receita"
              tabIndex={0}
            >
              <IconEdit className="h-4 w-4" />
            </Link>

            <Link
              href={`/pessoal/receitas/${recipeId}/preparar`}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              <IconFlame className="h-4 w-4 shrink-0" aria-hidden />
              {hasActiveSession ? "Continuar preparo" : "Iniciar preparo"}
            </Link>

            <button
              type="button"
              onClick={() => setListOpen(true)}
              className={iconBtn}
              aria-label="Adicionar à lista de compras"
              tabIndex={0}
            >
              <IconCheck className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 flex justify-center pb-0.5">
            <RecipePrintButton className="text-xs font-semibold text-muted transition hover:text-accent" />
          </div>
        </div>
      </div>

      <RecipeAddToListDialog
        recipeId={recipeId}
        recipeTitle={recipeTitle}
        open={listOpen}
        onClose={() => setListOpen(false)}
      />
    </>
  )
}
