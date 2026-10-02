import { NextRequest, NextResponse } from "next/server"
import { apiFetchRaw, ApiError, readApiErrorMessage } from "@/lib/api-server"

type RouteContext = {
  params: Promise<{ debtId: string }>
}

export const POST = async (request: NextRequest, context: RouteContext) => {
  const { debtId } = await context.params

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
      `/debt/${encodeURIComponent(debtId)}/attachment`,
      { method: "POST", body: formData }
    )

    if (!response.ok) {
      const message = await readApiErrorMessage(response)
      return NextResponse.json({ message }, { status: response.status })
    }

    const text = await response.text()
    return NextResponse.json(text ? JSON.parse(text) : null)
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.status }
      )
    }
    return NextResponse.json(
      { message: "Erro ao enviar o PDF" },
      { status: 500 }
    )
  }
}
