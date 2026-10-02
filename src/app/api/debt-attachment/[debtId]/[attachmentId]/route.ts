import { NextRequest, NextResponse } from "next/server"
import { apiFetchRaw, ApiError, readApiErrorMessage } from "@/lib/api-server"

type RouteContext = {
  params: Promise<{ debtId: string; attachmentId: string }>
}

export const GET = async (_request: NextRequest, context: RouteContext) => {
  const { debtId, attachmentId } = await context.params

  try {
    const response = await apiFetchRaw(
      `/debt/${encodeURIComponent(debtId)}/attachment/${encodeURIComponent(attachmentId)}/file`
    )

    if (!response.ok) {
      const message = await readApiErrorMessage(response)
      return NextResponse.json({ message }, { status: response.status })
    }

    const headers = new Headers({
      "Content-Type": "application/pdf",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    })
    const disposition = response.headers.get("content-disposition")
    if (disposition) headers.set("Content-Disposition", disposition)
    const length = response.headers.get("content-length")
    if (length) headers.set("Content-Length", length)

    return new NextResponse(response.body, { status: 200, headers })
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.status }
      )
    }
    return NextResponse.json(
      { message: "Erro ao abrir o PDF" },
      { status: 500 }
    )
  }
}
