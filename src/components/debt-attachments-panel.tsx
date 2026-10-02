"use client"

import { ChangeEvent, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { DebtAttachmentLink } from "@/components/debt-attachment-link"
import { IconFilePdf, IconPaperclip, IconWarning } from "@/components/icons"
import {
  DEBT_ATTACHMENT_ACCEPT,
  deleteDebtAttachment,
  formatFileSize,
  uploadDebtAttachment,
} from "@/lib/debt-attachment"
import { formatDate } from "@/lib/format"
import type { DebtAttachment } from "@/lib/types"

type DebtAttachmentsPanelProps = {
  debtId: string
  attachments: DebtAttachment[]
  showUploadErrorNotice?: boolean
}

export const DebtAttachmentsPanel = ({
  debtId,
  attachments,
  showUploadErrorNotice = false,
}: DebtAttachmentsPanelProps) => {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const carne = attachments.find((item) => item.installmentId === null) ?? null
  const installmentBoletoCount = attachments.filter(
    (item) => item.installmentId !== null
  ).length

  const refreshPage = () => {
    if (showUploadErrorNotice) {
      router.replace(`/financeiro/dividas/${debtId}`)
    }
    router.refresh()
  }

  const handleOpenPicker = () => {
    inputRef.current?.click()
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setIsUploading(true)
    setError(null)
    try {
      await uploadDebtAttachment(debtId, file)
      refreshPage()
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Erro ao enviar o PDF"
      )
    } finally {
      setIsUploading(false)
    }
  }

  const handleConfirmRemove = async () => {
    if (!carne) return

    setIsRemoving(true)
    setError(null)
    try {
      await deleteDebtAttachment(debtId, carne.id)
      setIsConfirmOpen(false)
      refreshPage()
    } catch (removeError) {
      setError(
        removeError instanceof Error ? removeError.message : "Erro ao remover o PDF"
      )
    } finally {
      setIsRemoving(false)
    }
  }

  const handleCancelRemove = () => {
    if (isRemoving) return
    setIsConfirmOpen(false)
  }

  const isBusy = isUploading || isRemoving

  return (
    <section
      className="rounded-2xl border border-border/80 bg-surface shadow-sm shadow-slate-200/40"
      aria-labelledby="debt-attachments-title"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="debt-attachments-title" className="text-base font-semibold">
          Boletos e carnê
        </h2>
        <p className="text-sm text-muted">
          O carnê vale para todas as parcelas. Boletos individuais têm prioridade
          na hora de pagar.
        </p>
      </div>

      <div className="space-y-3 p-4 md:p-5">
        {showUploadErrorNotice ? (
          <div
            className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
            role="status"
          >
            <IconWarning className="mt-0.5 size-4 shrink-0" />
            <p>
              A dívida foi criada, mas o PDF não foi enviado. Anexe o carnê
              novamente abaixo.
            </p>
          </div>
        ) : null}

        <input
          ref={inputRef}
          type="file"
          accept={DEBT_ATTACHMENT_ACCEPT}
          onChange={handleFileChange}
          disabled={isBusy}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />

        {carne ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300">
                <IconFilePdf className="size-6" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold" title={carne.originalName}>
                  {carne.originalName}
                </p>
                <p className="text-xs text-muted">
                  Carnê · {formatFileSize(carne.sizeBytes)} · enviado em{" "}
                  {formatDate(carne.createdAt)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex sm:shrink-0">
              <DebtAttachmentLink
                debtId={debtId}
                attachmentId={carne.id}
                scope="debt"
                label="Abrir"
                className="min-h-11 justify-center"
              />
              <button
                type="button"
                onClick={handleOpenPicker}
                disabled={isBusy}
                className="min-h-11 rounded-lg border border-border bg-surface px-3 text-xs font-semibold transition hover:border-accent hover:text-accent disabled:opacity-50"
                aria-label="Substituir o PDF do carnê"
              >
                {isUploading ? "Enviando..." : "Substituir"}
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmOpen(true)}
                disabled={isBusy}
                className="min-h-11 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-900/50"
                aria-label="Remover o PDF do carnê"
              >
                Remover
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleOpenPicker}
            disabled={isBusy}
            className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-dashed border-border bg-background px-4 py-3 text-left transition hover:border-accent hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
            aria-label="Anexar PDF do carnê da dívida"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface text-muted">
              <IconPaperclip className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                {isUploading ? "Enviando PDF..." : "Anexar carnê"}
              </span>
              <span className="block text-xs text-muted">
                Apenas PDF, até 10 MB
              </span>
            </span>
          </button>
        )}

        <p className="text-xs text-muted">
          {installmentBoletoCount > 0
            ? `${installmentBoletoCount} ${installmentBoletoCount === 1 ? "parcela tem" : "parcelas têm"} boleto próprio.`
            : "Nenhuma parcela tem boleto próprio ainda."}{" "}
          Anexe boletos individuais na lista de parcelas.
        </p>

        {error ? (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Remover carnê?"
        description="O PDF do carnê será apagado. Parcelas sem boleto próprio ficarão sem anexo."
        confirmLabel="Remover"
        loadingLabel="Removendo..."
        isLoading={isRemoving}
        onConfirm={handleConfirmRemove}
        onCancel={handleCancelRemove}
      />
    </section>
  )
}
