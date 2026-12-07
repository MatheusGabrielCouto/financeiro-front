"use client"

import { ChangeEvent, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { IconFilePdf, IconPaperclip } from "@/components/icons"
import { formatCurrency, formatDate, formatMonthLabel } from "@/lib/format"
import type { CardInvoicePreview } from "@/lib/types"

type CardInvoiceImportProps = {
  cardId: string
}

export const CardInvoiceImport = ({ cardId }: CardInvoiceImportProps) => {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<CardInvoicePreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const reset = () => {
    setFile(null)
    setPreview(null)
    setError(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  const send = async (selected: File, isPreview: boolean) => {
    const formData = new FormData()
    formData.append("file", selected)
    const response = await fetch(
      `/api/card-invoice/${cardId}${isPreview ? "?preview=1" : ""}`,
      { method: "POST", body: formData }
    )
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error(
        typeof payload.message === "string"
          ? payload.message
          : "Não foi possível ler a fatura"
      )
    }
    return payload
  }

  const run = async (action: () => Promise<void>) => {
    setIsLoading(true)
    setError(null)
    try {
      await action()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Erro de conexão")
    } finally {
      setIsLoading(false)
    }
  }

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0]
    // Permite escolher o mesmo arquivo de novo depois de um erro
    event.target.value = ""
    if (!selected) return
    setFile(selected)
    setPreview(null)
    void run(async () => setPreview(await send(selected, true)))
  }

  const handleConfirm = () => {
    if (!file || !preview) return
    const { month, year } = preview
    void run(async () => {
      await send(file, false)
      reset()
      router.push(`/financeiro/cartoes/${cardId}?month=${month}&year=${year}`)
      router.refresh()
    })
  }

  const lines = preview
    ? [
        ...(preview.carriedBalance !== 0
          ? [{ label: "Saldo não pago da fatura anterior", value: preview.carriedBalance }]
          : []),
        ...preview.charges.map((charge) => ({
          label: charge.description,
          value: charge.value,
        })),
        ...preview.items.map((item) => ({
          label: `${formatDate(`${item.date}T12:00:00.000Z`)} · ${item.description}${
            item.installment
              ? ` (${item.installment.current}/${item.installment.total})`
              : ""
          }`,
          value: item.value,
        })),
      ]
    : []

  return (
    <section className="space-y-4 overflow-hidden rounded-3xl border border-border/70 bg-surface p-5 shadow-sm shadow-slate-200/40">
      <div className="border-b border-border/70 pb-4">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
          Importar fatura
        </h3>
        <p className="mt-0.5 text-sm text-muted">
          Envie o PDF do Sicredi quando a fatura fechar, ou o de um mês anterior
          para guardar o histórico. Você confere antes de gravar.
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFile}
        disabled={isLoading}
        aria-label="PDF da fatura"
        tabIndex={-1}
        className="sr-only"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isLoading}
        className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-dashed border-border bg-background px-3 py-2 text-left transition hover:border-accent hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
          {file ? (
            <IconFilePdf className="size-5" />
          ) : (
            <IconPaperclip className="size-5" />
          )}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">
            {file ? file.name : "Escolher PDF da fatura"}
          </span>
          <span className="block text-xs text-muted" aria-live="polite">
            {isLoading && !preview
              ? "Lendo a fatura..."
              : file
                ? "Clique para trocar o arquivo"
                : "Apenas PDF, até 5 MB"}
          </span>
        </span>
      </button>

      {error ? (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      {preview ? (
        <div className="space-y-3">
          <div className="rounded-2xl border border-border/70 bg-background/40 px-4 py-3 text-sm">
            <p className="font-semibold">
              {formatMonthLabel(preview.month, preview.year)} ·{" "}
              {formatCurrency(preview.total)}
            </p>
            <p className="mt-0.5 text-muted">
              Vence em {formatDate(`${preview.dueDate}T12:00:00.000Z`)} · cartão
              final {preview.cardDigits}
            </p>
            {preview.historyBefore ? null : (
              <p className="text-muted">
                Parcelas nos próximos meses:{" "}
                {formatCurrency(preview.futureTotal)}
              </p>
            )}
            {preview.historyBefore && !preview.blockingReason ? (
              <p className="mt-2">
                É anterior à fatura de{" "}
                {formatMonthLabel(
                  preview.historyBefore.month,
                  preview.historyBefore.year
                )}
                , então entra como histórico: não mexe no saldo, no limite nem no
                que está em aberto.
              </p>
            ) : preview.previousPayments > 0 ? (
              <p className="text-muted">
                O PDF mostra {formatCurrency(preview.previousPayments)} pagos da
                fatura anterior. Importar não mexe no seu saldo.
              </p>
            ) : null}
          </div>

          {preview.manualPending.count > 0 ? (
            <p className="rounded-2xl border border-amber-300 px-4 py-3 text-sm" role="alert">
              Já existem {preview.manualPending.count} lançamento(s) manual(is)
              neste mês ({formatCurrency(preview.manualPending.total)}). Se forem
              compras desta fatura, elas ficarão em dobro.
            </p>
          ) : null}

          <ul className="scrollbar-thin max-h-72 divide-y divide-border/70 overflow-y-auto text-sm">
            {lines.map((line, index) => (
              <li key={index} className="flex justify-between gap-3 py-1.5">
                <span className="min-w-0 truncate">{line.label}</span>
                <span className="tabular-nums">{formatCurrency(line.value)}</span>
              </li>
            ))}
          </ul>

          {preview.blockingReason ? (
            <p className="text-sm text-danger" role="alert">
              {preview.blockingReason}
            </p>
          ) : null}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isLoading || preview.blockingReason !== null}
              className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
            >
              {isLoading ? "Importando..." : "Importar fatura"}
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={isLoading}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : null}
    </section>
  )
}
