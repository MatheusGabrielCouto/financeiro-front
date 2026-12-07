"use client"

import { useState } from "react"
import { CardInvoiceImport } from "@/components/card-invoice-import"
import { CreditCardPurchaseForm } from "@/components/credit-card-purchase-form"
import { IconImport, IconPlus } from "@/components/icons"

type CardActionsProps = {
  cardId: string
  /** Abre a importação de início, quando o mês ainda está vazio */
  startWithImport: boolean
}

type Panel = "import" | "purchase" | null

const ACTIONS = [
  { id: "import", label: "Importar fatura", Icon: IconImport },
  { id: "purchase", label: "Nova compra", Icon: IconPlus },
] as const

export const CardActions = ({ cardId, startWithImport }: CardActionsProps) => {
  const [panel, setPanel] = useState<Panel>(startWithImport ? "import" : null)

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {ACTIONS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setPanel(panel === id ? null : id)}
            aria-expanded={panel === id}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              panel === id
                ? "border-accent bg-accent-soft"
                : "border-border bg-surface hover:border-accent"
            }`}
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </button>
        ))}
      </div>

      {/* Ficam montados para não perder o que já foi preenchido */}
      <div hidden={panel !== "import"}>
        <CardInvoiceImport cardId={cardId} />
      </div>
      <div hidden={panel !== "purchase"}>
        <CreditCardPurchaseForm cardId={cardId} />
      </div>
    </div>
  )
}
