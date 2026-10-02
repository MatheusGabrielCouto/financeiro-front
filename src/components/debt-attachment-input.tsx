"use client"

import { ChangeEvent, useId, useRef, useState } from "react"
import { IconClose, IconFilePdf, IconPaperclip } from "@/components/icons"
import {
  DEBT_ATTACHMENT_ACCEPT,
  formatFileSize,
  validateDebtAttachmentFile,
} from "@/lib/debt-attachment"

type DebtAttachmentInputProps = {
  file: File | null
  onFileChange: (file: File | null) => void
  label?: string
  hint?: string
  disabled?: boolean
}

export const DebtAttachmentInput = ({
  file,
  onFileChange,
  label = "Carnê / boleto (PDF)",
  hint = "Opcional. Apenas PDF, até 10 MB.",
  disabled = false,
}: DebtAttachmentInputProps) => {
  const inputId = useId()
  const hintId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null
    event.target.value = ""
    if (!selected) return

    const validationError = validateDebtAttachmentFile(selected)
    if (validationError) {
      setError(validationError)
      return
    }

    setError(null)
    onFileChange(selected)
  }

  const handleRemove = () => {
    setError(null)
    onFileChange(null)
  }

  const handleOpenPicker = () => {
    inputRef.current?.click()
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium">
        {label}
      </label>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={DEBT_ATTACHMENT_ACCEPT}
        onChange={handleChange}
        disabled={disabled}
        className="sr-only"
        aria-describedby={hintId}
      />

      {file ? (
        <div className="flex min-h-14 items-center gap-3 rounded-xl border border-border bg-background px-3 py-2">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300">
            <IconFilePdf className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium" title={file.name}>
              {file.name}
            </p>
            <p className="text-xs text-muted">{formatFileSize(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={handleOpenPicker}
            disabled={disabled}
            className="hidden min-h-11 rounded-lg px-3 text-xs font-semibold text-accent transition hover:bg-surface disabled:opacity-50 sm:inline-flex sm:items-center"
            aria-label="Trocar o PDF selecionado"
          >
            Trocar
          </button>
          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-red-50 hover:text-danger disabled:opacity-50 dark:hover:bg-red-950/40"
            aria-label={`Remover ${file.name}`}
          >
            <IconClose className="size-5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleOpenPicker}
          disabled={disabled}
          className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-dashed border-border bg-background px-3 py-2 text-left transition hover:border-accent hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
          aria-label="Selecionar PDF do carnê ou boleto"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface text-muted">
            <IconPaperclip className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-medium">Anexar PDF</span>
            <span className="block text-xs text-muted">Toque para escolher o arquivo</span>
          </span>
        </button>
      )}

      <p id={hintId} className="text-xs text-muted">
        {hint}
      </p>

      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
