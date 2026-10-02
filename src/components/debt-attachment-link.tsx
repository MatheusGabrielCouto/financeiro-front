import { IconFilePdf } from "@/components/icons"
import { getDebtAttachmentUrl } from "@/lib/debt-attachment"
import type { DebtAttachmentScope } from "@/lib/types"

type DebtAttachmentLinkProps = {
  debtId: string
  attachmentId: string
  scope?: DebtAttachmentScope
  label?: string
  className?: string
}

const scopeLabel = (scope: DebtAttachmentScope) =>
  scope === "installment" ? "Boleto" : "Carnê"

export const DebtAttachmentLink = ({
  debtId,
  attachmentId,
  scope = "installment",
  label,
  className = "",
}: DebtAttachmentLinkProps) => {
  const text = label ?? scopeLabel(scope)

  return (
    <a
      href={getDebtAttachmentUrl(debtId, attachmentId)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-foreground transition hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${className}`}
      aria-label={`Abrir ${text.toLowerCase()} em PDF em nova aba`}
    >
      <IconFilePdf className="size-4 text-red-600 dark:text-red-300" />
      {text}
    </a>
  )
}
