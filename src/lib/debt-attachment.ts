import type { DebtAttachment } from "@/lib/types"

export const DEBT_ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024

export const DEBT_ATTACHMENT_ACCEPT = "application/pdf,.pdf"

const isPdfFile = (file: File) =>
  file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")

export const validateDebtAttachmentFile = (file: File): string | null => {
  if (!isPdfFile(file)) return "Selecione um arquivo PDF"
  if (file.size > DEBT_ATTACHMENT_MAX_BYTES) return "O PDF deve ter no máximo 10 MB"
  return null
}

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`
}

export const getDebtAttachmentUrl = (debtId: string, attachmentId: string) =>
  `/api/debt-attachment/${encodeURIComponent(debtId)}/${encodeURIComponent(attachmentId)}`

const readErrorMessage = async (response: Response, fallback: string) => {
  try {
    const data = (await response.json()) as { message?: string | string[] }
    if (Array.isArray(data.message)) return data.message.join(", ")
    if (typeof data.message === "string" && data.message) return data.message
  } catch {
    // ignore parse errors
  }
  return fallback
}

export const uploadDebtAttachment = async (
  debtId: string,
  file: File,
  installmentId?: string
): Promise<DebtAttachment> => {
  const validationError = validateDebtAttachmentFile(file)
  if (validationError) throw new Error(validationError)

  const formData = new FormData()
  const pdfFile =
    file.type === "application/pdf"
      ? file
      : new File([file], file.name, { type: "application/pdf" })
  formData.append("file", pdfFile)
  if (installmentId) formData.append("installmentId", installmentId)

  const response = await fetch(
    `/api/debt-attachment/${encodeURIComponent(debtId)}`,
    { method: "POST", body: formData }
  )

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Erro ao enviar o PDF"))
  }

  return (await response.json()) as DebtAttachment
}

export const deleteDebtAttachment = async (
  debtId: string,
  attachmentId: string
) => {
  const response = await fetch(
    `/api/proxy/debt/${encodeURIComponent(debtId)}/attachment/${encodeURIComponent(attachmentId)}`,
    { method: "DELETE" }
  )

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "Erro ao remover o PDF"))
  }
}
