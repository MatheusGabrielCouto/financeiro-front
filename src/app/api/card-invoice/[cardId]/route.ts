import { NextRequest, NextResponse } from "next/server"
import { apiFetchRaw, ApiError, readApiErrorMessage } from "@/lib/api-server"

type RouteContext = {
  params: Promise<{ cardId: string }>
}

// ?preview=1 só lê o PDF; sem o parâmetro, importa a fatura
export const POST = async (request: NextRequest, context: RouteContext) => {
  const { cardId } = await context.params
  const isPreview = request.nextUrl.searchParams.get("preview") === "1"

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { message: "Formulário inválido" },
      { status: 400 }
    )
  }

  try {
    const response = await apiFetchRaw(
      `/credit-card/${encodeURIComponent(cardId)}/import${isPreview ? "/preview" : ""}`,
      { method: "POST", body: formData }
    )

    if (!response.ok) {
      const message = await readApiErrorMessage(response)
      return NextResponse.json({ message }, { status: response.status })
    }

    return NextResponse.json(await response.json())
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.status }
      )
    }
    return NextResponse.json(
      { message: "Erro ao enviar a fatura" },
      { status: 500 }
    )
  }
}
