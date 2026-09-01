import Link from "next/link"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { RecipeBookActions } from "@/components/receitas/recipe-book-actions"
import { RecipeFiltersPanel } from "@/components/receitas/recipe-filters-panel"
import { RecipeListWithSelection } from "@/components/receitas/recipe-list-with-selection"
import {
  RecipeMobileFab,
  RecipePageHeader,
  RecipeQuickLink,
  RecipeSectionHeader,
} from "@/components/receitas/recipe-layout"
import { RecipeSearch } from "@/components/receitas/recipe-search"
import { ApiError } from "@/lib/api-server"
import { getRecipeCategories, getRecipes } from "@/lib/finance-api"
import type { RecipeListItem } from "@/lib/types"
import {
  buildRecipeApiParams,
  getRecipeExportScopeLabel,
  getRecipeFilterCounts,
  hasRecipeListFilters,
  parseRecipeFilters,
} from "@/lib/recipe-filters"
import { getRecipeCategoryVisual } from "@/lib/recipe-colors"

type ReceitasPageProps = {
  searchParams: Promise<{
    categoryId?: string
    q?: string
    favorites?: string
    difficulty?: string
    maxTime?: string
    cooked?: string
    uncategorized?: string
    sort?: string
    select?: string
    add?: string
    archived?: string
  }>
}

const RecipeToolbarFallback = () => (
  <div className="recipe-section-card space-y-4 p-4">
    <div className="h-12 animate-pulse rounded-2xl bg-accent-soft/30" />
    <div className="recipe-chip-scroll">
      <div className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-accent-soft/30" />
      <div className="h-10 w-32 shrink-0 animate-pulse rounded-full bg-accent-soft/30" />
      <div className="h-10 w-28 shrink-0 animate-pulse rounded-full bg-accent-soft/30" />
    </div>
  </div>
)

const RecentlyCookedStrip = ({ recipes }: { recipes: RecipeListItem[] }) => {
  const recent = [...recipes]
    .filter((recipe) => recipe.lastCookedAt)
    .sort((a, b) => (b.lastCookedAt ?? "").localeCompare(a.lastCookedAt ?? ""))
    .slice(0, 8)

  if (recent.length === 0) return null

  return (
    <section aria-labelledby="recent-recipes-heading">
      <RecipeSectionHeader
        eyebrow="Continue de onde parou"
        title="Preparadas recentemente"
        id="recent-recipes-heading"
      />

      <div className="recipe-quick-scroll">
        {recent.map((recipe) => {
          const visual = getRecipeCategoryVisual(recipe.category?.color ?? "violet")

          return (
            <RecipeQuickLink
              key={recipe.id}
              href={`/pessoal/receitas/${recipe.id}/preparar`}
              emoji={recipe.category?.emoji ?? "🍽️"}
              title={recipe.title}
              meta={`Feita ${recipe.timesCooked}x · Preparar de novo`}
              accentClass={visual.iconBg}
            />
          )
        })}
      </div>
    </section>
  )
}

const ReceitasPage = async ({ searchParams }: ReceitasPageProps) => {
  const params = await searchParams
  const favoritesOnly = params.favorites === "1"
  const archivedOnly = params.archived === "1"
  const filters = parseRecipeFilters(params)
  const apiParams = buildRecipeApiParams(params, favoritesOnly)
  const hasFilters = hasRecipeListFilters(params, favoritesOnly)

  try {
    const [categories, allRecipes, archivedRecipes, filteredRecipes] = await Promise.all([
      getRecipeCategories(),
      getRecipes(),
      getRecipes({ archivedOnly: true }),
      getRecipes(apiParams),
    ])

    const recipes = filteredRecipes
    const filterCounts = getRecipeFilterCounts(allRecipes)
    const favoriteCount = allRecipes.filter((recipe) => recipe.isFavorite).length
    const favoriteRecipes = allRecipes.filter((recipe) => recipe.isFavorite).slice(0, 8)
    const totalCooked = allRecipes.reduce((sum, recipe) => sum + recipe.timesCooked, 0)
    const showGrouped = !hasFilters && recipes.length > 0
    const exportScopeLabel = getRecipeExportScopeLabel(
      params,
      favoritesOnly,
      categories.find((category) => category.id === params.categoryId)?.name
    )

    return (
      <div className="space-y-5 pb-24 sm:space-y-6 sm:pb-6">
        <RecipePageHeader
          title="Livro de receitas"
          subtitle="Encontre o que cozinhar, ajuste porções e entre no modo preparo."
          stats={[
            { label: "Receitas", value: allRecipes.length },
            { label: "Coleções", value: categories.length },
            { label: "Preparos", value: totalCooked },
          ]}
          actions={
            <RecipeBookActions
              apiParams={apiParams}
              recipeCount={recipes.length}
              exportScopeLabel={exportScopeLabel}
              allRecipesCount={allRecipes.length}
              variant="desktop"
            />
          }
        />

        <RecipeBookActions
          apiParams={apiParams}
          recipeCount={recipes.length}
          exportScopeLabel={exportScopeLabel}
          allRecipesCount={allRecipes.length}
          variant="mobile"
        />

        {!hasFilters && favoriteRecipes.length > 0 ? (
          <section aria-labelledby="favorite-recipes-heading">
            <RecipeSectionHeader
              eyebrow="Acesso rápido"
              title="Favoritas"
              id="favorite-recipes-heading"
              action={
                <Link
                  href="/pessoal/receitas?favorites=1"
                  className="text-sm font-semibold text-accent hover:underline"
                >
                  Ver todas
                </Link>
              }
            />
            <div className="recipe-quick-scroll">
              {favoriteRecipes.map((recipe) => (
                <RecipeQuickLink
                  key={recipe.id}
                  href={`/pessoal/receitas/${recipe.id}`}
                  emoji="★"
                  title={recipe.title}
                  meta="Abrir receita"
                  accentClass="bg-amber-500/15 text-amber-600"
                />
              ))}
            </div>
          </section>
        ) : null}

        {!hasFilters ? <RecentlyCookedStrip recipes={allRecipes} /> : null}

        <div className="recipe-sticky-toolbar">
          <Suspense fallback={<RecipeToolbarFallback />}>
            <div className="space-y-3">
              <RecipeSearch initialValue={params.q ?? ""} />
              <RecipeFiltersPanel
                categories={categories}
                activeCategoryId={params.categoryId}
                favoritesOnly={favoritesOnly}
                uncategorized={filters.uncategorized}
                archivedOnly={archivedOnly}
                archivedCount={archivedRecipes.length}
                activeCategoryName={
                  categories.find((category) => category.id === params.categoryId)?.name
                }
                filters={filters}
                counts={filterCounts}
                totalCount={allRecipes.length}
                favoriteCount={favoriteCount}
                searchQuery={params.q?.trim()}
              />
            </div>
          </Suspense>
        </div>

        <Suspense fallback={<RecipeToolbarFallback />}>
          <RecipeListWithSelection
            recipes={recipes}
            categories={categories}
            showGrouped={showGrouped}
            hasFilters={hasFilters}
            initialSelectMode={params.select === "1"}
            initialSelectedId={params.add}
          />
        </Suspense>

        <RecipeMobileFab />
      </div>
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login")
    }
    throw error
  }
}

export default ReceitasPage
