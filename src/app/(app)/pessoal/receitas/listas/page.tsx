import Link from "next/link"
import { redirect } from "next/navigation"
import { IconCheck } from "@/components/icons"
import { RecipeShoppingListCard } from "@/components/receitas/recipe-shopping-list-card"
import {
  RecipePageHeader,
  RecipeSectionHeader,
} from "@/components/receitas/recipe-layout"
import { ApiError } from "@/lib/api-server"
import { getRecipeShoppingLists } from "@/lib/finance-api"

const ListasPage = async () => {
  try {
    const lists = await getRecipeShoppingLists()
    const totalItems = lists.reduce((sum, list) => sum + list.itemCount, 0)
    const pendingItems = lists.reduce(
      (sum, list) => sum + (list.itemCount - list.checkedCount),
      0
    )
    const completedLists = lists.filter(
      (list) => list.itemCount > 0 && list.checkedCount >= list.itemCount
    ).length

    return (
      <div className="space-y-5 pb-24 sm:space-y-6 sm:pb-6">
        <RecipePageHeader
          eyebrow="Receitas"
          title="Listas de compras"
          subtitle="Monte listas a partir das receitas, marque na loja e reutilize quando quiser."
          stats={[
            { label: "Listas", value: lists.length },
            { label: "Pendentes", value: pendingItems },
            { label: "Concluídas", value: completedLists },
          ]}
          actions={
            <Link
              href="/pessoal/receitas?select=1"
              className="interactive-lift inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              <IconCheck className="h-4 w-4 shrink-0" aria-hidden />
              Nova lista
            </Link>
          }
        />

        <div className="sm:hidden">
          <Link
            href="/pessoal/receitas"
            className="text-sm font-semibold text-accent hover:underline"
          >
            ← Voltar ao livro de receitas
          </Link>
        </div>

        {lists.length === 0 ? (
          <div className="recipe-section-card border-dashed px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft/40 text-accent">
              <IconCheck className="h-7 w-7" />
            </span>
            <p className="mt-4 font-medium">Nenhuma lista salva ainda</p>
            <p className="mt-2 text-sm text-muted">
              Selecione receitas no livro e gere sua primeira lista de compras.
            </p>
            <Link
              href="/pessoal/receitas?select=1"
              className="mt-6 inline-flex w-full max-w-xs items-center justify-center rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white hover:bg-accent-hover sm:w-auto"
            >
              Montar lista
            </Link>
          </div>
        ) : (
          <>
            <RecipeSectionHeader
              eyebrow="Suas listas"
              title={`${lists.length} lista${lists.length === 1 ? "" : "s"} · ${totalItems} itens no total`}
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {lists.map((list) => (
                <RecipeShoppingListCard key={list.id} list={list} />
              ))}
            </div>
          </>
        )}

        <Link
          href="/pessoal/receitas?select=1"
          className="interactive-lift fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-white shadow-lg shadow-accent/25 transition hover:bg-accent-hover sm:hidden"
          aria-label="Nova lista de compras"
          tabIndex={0}
        >
          <IconCheck className="h-6 w-6" />
        </Link>
      </div>
    )
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login")
    }
    throw error
  }
}

export default ListasPage
