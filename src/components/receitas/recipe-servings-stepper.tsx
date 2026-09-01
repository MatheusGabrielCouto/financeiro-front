"use client"

import Link from "next/link"

type RecipeServingsStepperProps = {
  baseServings: number | null
  servings: number
  onServingsChange: (value: number) => void
  editHref?: string
}

export const RecipeServingsStepper = ({
  baseServings,
  servings,
  onServingsChange,
  editHref,
}: RecipeServingsStepperProps) => {
  if (!baseServings || baseServings <= 0) {
    return (
      <p className="text-sm text-muted">
        Cadastre as porções na edição para ajustar as quantidades.
        {editHref ? (
          <>
            {" "}
            <Link href={editHref} className="font-semibold text-accent hover:underline">
              Editar receita
            </Link>
          </>
        ) : null}
      </p>
    )
  }

  const handleDecrease = () => {
    onServingsChange(Math.max(1, servings - 1))
  }

  const handleIncrease = () => {
    onServingsChange(servings + 1)
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/70 bg-background/50 p-3">
      <span className="text-sm font-semibold">Porções</span>
      <div className="inline-flex items-center overflow-hidden rounded-xl border border-border bg-background shadow-sm">
        <button
          type="button"
          onClick={handleDecrease}
          disabled={servings <= 1}
          className="h-11 w-11 text-lg font-semibold transition hover:bg-accent-soft/40 disabled:opacity-40"
          aria-label="Diminuir porções"
        >
          −
        </button>
        <span className="min-w-10 px-2 text-center text-sm font-semibold tabular-nums" aria-live="polite">
          {servings}
        </span>
        <button
          type="button"
          onClick={handleIncrease}
          className="h-11 w-11 text-lg font-semibold transition hover:bg-accent-soft/40"
          aria-label="Aumentar porções"
        >
          +
        </button>
      </div>
      {servings !== baseServings ? (
        <button
          type="button"
          onClick={() => onServingsChange(baseServings)}
          className="text-sm font-semibold text-accent hover:underline"
        >
          Voltar para {baseServings}
        </button>
      ) : null}
    </div>
  )
}
