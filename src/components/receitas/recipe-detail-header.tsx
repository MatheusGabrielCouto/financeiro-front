import Link from "next/link"
import Image from "next/image"
import { IconChevron } from "@/components/icons"
import { RecipeFavoriteButton } from "@/components/receitas/recipe-favorite-button"
import { RecipeDetailToolbar } from "@/components/receitas/recipe-detail-toolbar"
import { RecipeMetaPill } from "@/components/receitas/recipe-layout"
import type { Recipe } from "@/lib/types"
import { getRecipeCategoryVisual } from "@/lib/recipe-colors"
import { formatRecipeDuration, RECIPE_DIFFICULTY_LABELS } from "@/lib/recipe-labels"

type RecipeDetailHeaderProps = {
  recipe: Recipe
  hasActiveSession: boolean
}

export const RecipeDetailHeader = ({ recipe, hasActiveSession }: RecipeDetailHeaderProps) => {
  const visual = getRecipeCategoryVisual(recipe.category?.color ?? "violet")
  const duration = formatRecipeDuration(recipe.prepMinutes, recipe.cookMinutes)

  const metaItems = [
    duration ? { label: "Tempo", value: duration } : null,
    recipe.servings ? { label: "Porções", value: recipe.servings } : null,
    recipe.difficulty
      ? { label: "Dificuldade", value: RECIPE_DIFFICULTY_LABELS[recipe.difficulty] }
      : null,
    { label: "Preparada", value: `${recipe.timesCooked}x` },
    recipe.isFavorite ? { label: "Status", value: "★ Favorita", highlight: true } : null,
    { label: "Itens", value: recipe.ingredients.length },
  ].filter(Boolean) as { label: string; value: string | number; highlight?: boolean }[]

  const coverImage = recipe.coverPhotoUrl ? (
    <Image
      src={recipe.coverPhotoUrl}
      alt={recipe.title}
      fill
      className="object-cover"
      priority
      unoptimized
    />
  ) : (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br ${visual.placeholder}`}
    >
      <span className="text-6xl md:text-7xl" aria-hidden>
        {recipe.category?.emoji ?? "🍽️"}
      </span>
    </div>
  )

  return (
    <>
      {/* Mobile: capa + card de título */}
      <section className="overflow-hidden sm:hidden print:hidden">
        <div className="relative aspect-[5/4] overflow-hidden rounded-3xl border border-border/60">
          {coverImage}
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-3">
            <Link
              href="/pessoal/receitas"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/50"
              aria-label="Voltar ao livro de receitas"
              tabIndex={0}
            >
              <IconChevron className="h-4 w-4 rotate-180" aria-hidden />
            </Link>
            <RecipeFavoriteButton
              recipeId={recipe.id}
              isFavorite={recipe.isFavorite}
              variant="detail"
            />
          </div>
        </div>

        <div className="recipe-section-card relative z-10 -mt-5 mx-0 space-y-4 p-4">
          <div className="flex flex-wrap gap-2">
            {recipe.category ? (
              <span className="recipe-meta-pill text-xs">
                {recipe.category.emoji} {recipe.category.name}
              </span>
            ) : null}
            {recipe.archivedAt ? (
              <span className="recipe-meta-pill text-xs text-muted">Arquivada</span>
            ) : null}
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold leading-tight tracking-tight">
            {recipe.title}
          </h1>

          {recipe.description ? (
            <p className="line-clamp-3 text-sm leading-relaxed text-muted">{recipe.description}</p>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            {metaItems.map((item) => (
              <RecipeMetaPill
                key={item.label}
                label={item.label}
                value={item.value}
                highlight={item.highlight}
                className="w-full justify-between"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Desktop: hero com overlay */}
      <section className="relative hidden overflow-hidden rounded-3xl border border-border/60 sm:block print:hidden">
        <div className="relative aspect-[2/1] md:aspect-[21/9]">
          {coverImage}
          <div className="recipe-card-overlay absolute inset-0" aria-hidden />

          <div className="absolute right-5 top-5 z-10">
            <RecipeFavoriteButton
              recipeId={recipe.id}
              isFavorite={recipe.isFavorite}
              variant="detail"
            />
          </div>

          <div className="absolute inset-x-0 bottom-0 z-10 p-6 text-white md:p-7">
            <Link
              href="/pessoal/receitas"
              className="inline-flex items-center text-sm font-medium text-white/80 transition hover:text-white"
            >
              ← Livro de receitas
            </Link>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex flex-wrap gap-2">
                  {recipe.category ? (
                    <span className="inline-flex rounded-full border border-white/20 bg-black/30 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                      {recipe.category.emoji} {recipe.category.name}
                    </span>
                  ) : null}
                  {recipe.archivedAt ? (
                    <span className="inline-flex rounded-full border border-white/20 bg-black/30 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                      Arquivada
                    </span>
                  ) : null}
                </div>
                <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                  {recipe.title}
                </h1>
              </div>

              <div className="hidden xl:block">
                <RecipeDetailToolbar recipe={recipe} hasActiveSession={hasActiveSession} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meta pills desktop (below hero) */}
      <div className="recipe-chip-scroll hidden sm:flex print:hidden">
        {metaItems.map((item) => (
          <RecipeMetaPill
            key={item.label}
            label={item.label}
            value={item.value}
            highlight={item.highlight}
          />
        ))}
      </div>
    </>
  )
}
