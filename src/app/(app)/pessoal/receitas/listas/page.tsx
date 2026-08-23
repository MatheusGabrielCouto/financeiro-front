import Link from "next/link"
import { redirect } from "next/navigation"
import { IconCheck } from "@/components/icons"
import { RecipeShoppingListCard } from "@/components/receitas/recipe-shopping-list-card"
import { ApiError } from "@/lib/api-server"
import { getRecipeShoppingLists } from "@/lib/finance-api"

const ListasPage = async () => {
  try {
    const lists = await getRecipeShoppingLists()

    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-3xl border border-border/70 dark:border-border/50">
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 px-5 py-6 text-white md:px-7 md:py-7">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-emerald-400/15 blur-3xl" />

            <div className="relative flex flex-wrap items-start justify-between gap-5">
              <div className="max-w-2xl">
                <Link
                  href="/pessoal/receitas"
                  className="text-sm font-medium text-emerald-200/90 transition hover:text-white"
                >
                  ← Livro de receitas
                </Link>
                <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                  Listas de compras
                </h1>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
                  Suas listas salvas a partir de receitas selecionadas. Marque os itens na loja e
                  reutilize quando quiser.
                </p>
              </div>

              <Link
                href="/pessoal/receitas?select=1"
                className="interactive-lift inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                <IconCheck className="h-4 w-4" />
                Nova lista
              </Link>
            </div>
          </div>
        </section>

        {lists.length === 0 ? (
          <div className="panel-soft rounded-2xl border border-dashed border-border px-6 py-16 text-center">
            <IconCheck className="mx-auto h-10 w-10 text-muted" />
            <p className="mt-4 font-medium">Nenhuma lista salva ainda</p>
            <p className="mt-2 text-sm text-muted">
              Selecione receitas no livro de receitas e gere sua primeira lista de compras.
            </p>
            <Link
              href="/pessoal/receitas?select=1"
              className="mt-5 inline-flex rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Montar lista
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {lists.map((list) => (
              <RecipeShoppingListCard key={list.id} list={list} />
            ))}
          </div>
        )}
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
