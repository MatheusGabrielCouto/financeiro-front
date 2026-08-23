import { redirect } from "next/navigation"
import { RecipeShoppingListDetail } from "@/components/receitas/recipe-shopping-list-detail"
import { ApiError } from "@/lib/api-server"
import { getRecipeShoppingList } from "@/lib/finance-api"

type ListaDetailPageProps = {
  params: Promise<{ id: string }>
}

const ListaDetailPage = async ({ params }: ListaDetailPageProps) => {
  const { id } = await params

  try {
    const list = await getRecipeShoppingList(id)
    return <RecipeShoppingListDetail initialList={list} />
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/login")
    }
    if (error instanceof ApiError && error.status === 404) {
      redirect("/pessoal/receitas/listas")
    }
    throw error
  }
}

export default ListaDetailPage
