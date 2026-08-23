"use client"

type RecipeSelectionBarProps = {
  selectedCount: number
  onGenerate: () => void
  onCancel: () => void
}

export const RecipeSelectionBar = ({
  selectedCount,
  onGenerate,
  onCancel,
}: RecipeSelectionBarProps) => {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-surface/95 px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-surface/90">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">
          {selectedCount === 0
            ? "Selecione ao menos uma receita"
            : `${selectedCount} receita${selectedCount === 1 ? "" : "s"} selecionada${selectedCount === 1 ? "" : "s"}`}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onGenerate}
            disabled={selectedCount === 0}
            className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Gerar lista
          </button>
        </div>
      </div>
    </div>
  )
}
