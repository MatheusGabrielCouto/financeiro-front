import type { RecipeCategory, RecipeListItem } from "@/lib/types"
import { getRecipeCategoryVisual } from "@/lib/recipe-colors"
import { RecipeCard } from "@/components/receitas/recipe-card"

type SelectionProps = {
  selectionMode: true
  selectedIds: string[]
  onToggleSelect: (recipeId: string) => void
}

type RecipeGroupedListProps = {
  categories: RecipeCategory[]
  recipes: RecipeListItem[]
  selection?: SelectionProps
}

export const RecipeGroupedList = ({
  categories,
  recipes,
  selection,
}: RecipeGroupedListProps) => {
  const sortedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder)
  const uncategorized = recipes.filter((recipe) => !recipe.categoryId)

  return (
    <div className="space-y-8 sm:space-y-10">
      {sortedCategories.map((category) => {
        const categoryRecipes = recipes.filter((recipe) => recipe.categoryId === category.id)
        if (categoryRecipes.length === 0) return null

        const visual = getRecipeCategoryVisual(category.color)

        return (
          <section key={category.id} aria-labelledby={`recipe-section-${category.id}`}>
            <header className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-border/50 pb-3">
              <div>
                <p className={`text-[0.6875rem] font-semibold uppercase tracking-[0.16em] ${visual.label}`}>
                  Coleção
                </p>
                <h2
                  id={`recipe-section-${category.id}`}
                  className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight sm:text-2xl"
                >
                  <span aria-hidden className="mr-2">
                    {category.emoji}
                  </span>
                  {category.name}
                </h2>
              </div>
              <p className="recipe-meta-pill text-xs">
                {categoryRecipes.length} receita{categoryRecipes.length === 1 ? "" : "s"}
              </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {categoryRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  selectionMode={selection?.selectionMode}
                  selected={selection?.selectedIds.includes(recipe.id)}
                  onToggleSelect={selection?.onToggleSelect}
                />
              ))}
            </div>
          </section>
        )
      })}

      {uncategorized.length > 0 ? (
        <section aria-labelledby="recipe-section-uncategorized">
          <header className="mb-4 border-b border-border/50 pb-3">
            <h2
              id="recipe-section-uncategorized"
              className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight"
            >
              Sem categoria
            </h2>
          </header>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {uncategorized.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                selectionMode={selection?.selectionMode}
                selected={selection?.selectedIds.includes(recipe.id)}
                onToggleSelect={selection?.onToggleSelect}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
