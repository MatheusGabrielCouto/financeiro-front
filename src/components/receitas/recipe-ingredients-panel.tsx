"use client"

import { useState } from "react"
import type { RecipeIngredient } from "@/lib/types"
import { formatIngredientLine } from "@/lib/recipe-labels"
import { getRecipeCategoryVisual } from "@/lib/recipe-colors"
import { getServingsScale } from "@/lib/recipe-servings"
import { RecipeServingsStepper } from "@/components/receitas/recipe-servings-stepper"

type RecipeIngredientsPanelProps = {
  ingredients: RecipeIngredient[]
  categoryColor?: string | null
  servings?: number | null
  editHref?: string
}

type IngredientGroup = {
  label: string | null
  items: RecipeIngredient[]
}

const groupIngredients = (ingredients: RecipeIngredient[]): IngredientGroup[] => {
  const groups: IngredientGroup[] = []

  for (const item of ingredients) {
    const label = item.groupLabel?.trim() || null
    const last = groups[groups.length - 1]

    if (last && last.label === label) {
      last.items.push(item)
      continue
    }

    groups.push({ label, items: [item] })
  }

  return groups
}

export const RecipeIngredientsPanel = ({
  ingredients,
  categoryColor,
  servings,
  editHref,
}: RecipeIngredientsPanelProps) => {
  const visual = getRecipeCategoryVisual(categoryColor ?? "violet")
  const groups = groupIngredients(ingredients)
  const [currentServings, setCurrentServings] = useState(servings ?? 1)
  const scale = getServingsScale(servings, currentServings)

  if (ingredients.length === 0) {
    return (
      <div className="recipe-section-card border-dashed px-4 py-10 text-center">
        <p className="text-sm text-muted">Nenhum ingrediente cadastrado</p>
      </div>
    )
  }

  return (
    <div className="recipe-section-card space-y-4 p-4 sm:p-5">
      <div>
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
          Lista
        </p>
        <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
          Ingredientes
        </h2>
        <p className="mt-1 text-sm text-muted">
          {ingredients.length} item{ingredients.length === 1 ? "" : "s"}
        </p>
      </div>

      <RecipeServingsStepper
        baseServings={servings ?? null}
        servings={currentServings}
        onServingsChange={setCurrentServings}
        editHref={editHref}
      />

      <div className="space-y-4">
        {groups.map((group, groupIndex) => (
          <div key={`${group.label ?? "default"}-${groupIndex}`}>
            {group.label ? (
              <p
                className={`mb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] ${visual.label}`}
              >
                {group.label}
              </p>
            ) : null}
            <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/70">
              {group.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 bg-background/40 px-3.5 py-3 text-sm sm:px-4"
                >
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden
                  />
                  <span className="leading-relaxed">{formatIngredientLine(item, scale)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
