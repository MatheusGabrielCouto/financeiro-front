import Link from "next/link"
import { redirect } from "next/navigation"
import { RecipeDetailHeader } from "@/components/receitas/recipe-detail-header"
import { RecipeDetailMobileActions } from "@/components/receitas/recipe-detail-mobile-actions"
import { RecipeDetailNav } from "@/components/receitas/recipe-detail-nav"
import { RecipeDetailToolbar } from "@/components/receitas/recipe-detail-toolbar"
import { RecipeHistoryList } from "@/components/receitas/recipe-history-list"
import { RecipeIngredientsPanel } from "@/components/receitas/recipe-ingredients-panel"
import { RecipeLifecycleActions } from "@/components/receitas/recipe-lifecycle-actions"
import { RecipeSectionCard } from "@/components/receitas/recipe-layout"
import { RecipeNotesPanel } from "@/components/receitas/recipe-notes-panel"
import { RecipePhotoGallery } from "@/components/receitas/recipe-photo-gallery"
import { RecipeStepsPanel } from "@/components/receitas/recipe-steps-panel"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { ApiError } from "@/lib/api-server"
import {
  getRecipe,
  getRecipeCookHistory,
  getRecipeCookSession,
} from "@/lib/finance-api"

type ReceitaDetailPageProps = {
  params: Promise<{ id: string }>
}

const ReceitaDetailPage = async ({ params }: ReceitaDetailPageProps) => {
  const { id } = await params

  try {
    const [recipe, history, activeSession] = await Promise.all([
      getRecipe(id),
      getRecipeCookHistory(id),
      getRecipeCookSession(id),
    ])

    const hasActiveSession = activeSession?.status === "IN_PROGRESS"

    return (
      <div className="space-y-4 pb-32 sm:space-y-5 sm:pb-28 xl:pb-6" id="recipe-print-root">
        <RecipeDetailHeader recipe={recipe} hasActiveSession={hasActiveSession} />

        <div className="hidden print:block">
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold">{recipe.title}</h1>
          {recipe.description ? <p className="mt-2 text-sm">{recipe.description}</p> : null}
        </div>

        {hasActiveSession ? (
          <Link
            href={`/pessoal/receitas/${recipe.id}/preparar`}
            className="recipe-section-card flex items-center justify-between gap-3 border-accent/30 bg-accent-soft/25 px-4 py-3.5 transition hover:bg-accent-soft/40 print:hidden"
          >
            <span className="text-sm font-semibold text-accent">
              Preparo em andamento — toque para continuar
            </span>
            <span className="text-sm font-semibold text-accent" aria-hidden>
              →
            </span>
          </Link>
        ) : null}

        <div className="hidden flex-wrap gap-2 print:hidden sm:flex xl:hidden">
          <RecipeDetailToolbar
            recipe={recipe}
            hasActiveSession={hasActiveSession}
            variant="plain"
          />
        </div>

        <div className="print:hidden">
          <RecipeDetailNav />
        </div>

        <div className="grid gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_18rem] xl:items-start xl:gap-6">
          <div className="space-y-4 sm:space-y-6 xl:order-1">
            <div id="ingredientes" className="scroll-mt-[4.5rem] sm:scroll-mt-24 xl:hidden">
              <RecipeIngredientsPanel
                ingredients={recipe.ingredients}
                categoryColor={recipe.category?.color}
                servings={recipe.servings}
                editHref={`/pessoal/receitas/${recipe.id}/editar`}
              />
            </div>

            <div id="preparo" className="scroll-mt-[4.5rem] sm:scroll-mt-24">
              <RecipeStepsPanel steps={recipe.steps} />
            </div>

            <RecipeSectionCard id="resumo" className="scroll-mt-[4.5rem] space-y-3 sm:scroll-mt-24">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
                Visão geral
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
                Sobre a receita
              </h2>
              {recipe.description ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">
                  {recipe.description}
                </p>
              ) : (
                <p className="text-sm text-muted">Sem descrição cadastrada.</p>
              )}
            </RecipeSectionCard>

            <RecipeSectionCard id="fotos" className="scroll-mt-[4.5rem] sm:scroll-mt-24 print:hidden">
              <RecipePhotoGallery
                recipeId={recipe.id}
                photos={recipe.photos}
                coverPhotoId={recipe.coverPhotoId}
              />
            </RecipeSectionCard>

            <RecipeSectionCard id="anotacoes" className="scroll-mt-[4.5rem] sm:scroll-mt-24 print:hidden">
              <RecipeNotesPanel recipeId={recipe.id} notes={recipe.notes} />
            </RecipeSectionCard>

            <RecipeSectionCard id="historico" className="scroll-mt-[4.5rem] space-y-4 sm:scroll-mt-24 print:hidden">
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  Registro
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
                  Histórico de preparos
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Cada vez que você conclui o modo preparo
                </p>
              </div>
              <RecipeHistoryList history={history} />
            </RecipeSectionCard>

            <RecipeSectionCard className="space-y-4 print:hidden">
              <RecipeLifecycleActions recipe={recipe} />
              <ProxyActionButton
                path={`/recipe/${recipe.id}`}
                method="DELETE"
                label="Excluir receita"
                confirmTitle="Excluir receita"
                confirmMessage={`Excluir "${recipe.title}" permanentemente?`}
                variant="danger"
                ariaLabel={`Excluir receita ${recipe.title}`}
                redirectTo="/pessoal/receitas"
              />
            </RecipeSectionCard>
          </div>

          <aside className="hidden scroll-mt-24 space-y-4 xl:order-2 xl:sticky xl:top-24 xl:block">
            <div id="ingredientes-desktop">
              <RecipeIngredientsPanel
                ingredients={recipe.ingredients}
                categoryColor={recipe.category?.color}
                servings={recipe.servings}
                editHref={`/pessoal/receitas/${recipe.id}/editar`}
              />
            </div>

            <Link
              href={`/pessoal/receitas/${recipe.id}/preparar`}
              className="flex w-full items-center justify-center rounded-xl bg-accent px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-accent-hover print:hidden"
            >
              {hasActiveSession ? "Continuar preparo" : "Iniciar preparo"}
            </Link>
          </aside>
        </div>

        <RecipeDetailMobileActions
          recipeId={recipe.id}
          recipeTitle={recipe.title}
          hasActiveSession={hasActiveSession}
        />
      </div>
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login")
    }
    if (error instanceof ApiError && error.status === 404) {
      redirect("/pessoal/receitas")
    }
    throw error
  }
}

export default ReceitaDetailPage
