import type { RecipeStep } from "@/lib/types"

type RecipeStepsPanelProps = {
  steps: RecipeStep[]
}

export const RecipeStepsPanel = ({ steps }: RecipeStepsPanelProps) => {
  if (steps.length === 0) {
    return (
      <div className="recipe-section-card border-dashed px-4 py-10 text-center">
        <p className="text-sm text-muted">Nenhum passo cadastrado</p>
      </div>
    )
  }

  return (
    <section className="space-y-4" aria-labelledby="preparo-heading">
      <div>
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
          Passo a passo
        </p>
        <h2
          id="preparo-heading"
          className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight"
        >
          Modo de preparo
        </h2>
        <p className="mt-1 text-sm text-muted">
          {steps.length} passo{steps.length === 1 ? "" : "s"}
        </p>
      </div>

      <ol className="relative space-y-0">
        {steps.map((step, index) => (
          <li key={step.id} className="relative flex gap-4 pb-6 last:pb-0">
            {index < steps.length - 1 ? (
              <span
                className="absolute left-[1.125rem] top-10 h-[calc(100%-1.5rem)] w-px bg-border"
                aria-hidden
              />
            ) : null}

            <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white shadow-sm shadow-accent/25">
              {index + 1}
            </span>

            <div className="recipe-section-card min-w-0 flex-1 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold">Passo {index + 1}</p>
                {step.timerMinutes ? (
                  <span className="recipe-meta-pill py-0.5 text-xs text-accent">
                    ⏱ {step.timerMinutes} min
                  </span>
                ) : null}
              </div>
              <p className="mt-2.5 whitespace-pre-wrap text-[0.9375rem] leading-relaxed sm:text-base">
                {step.instruction}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
