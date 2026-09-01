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
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/90">
      <div className="recipe-safe-bottom mx-auto flex max-w-3xl flex-col gap-3 px-4 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold">
          {selectedCount === 0
            ? "Selecione ao menos uma receita"
            : `${selectedCount} receita${selectedCount === 1 ? "" : "s"} selecionada${selectedCount === 1 ? "" : "s"}`}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-accent-soft/40 sm:flex-none sm:py-2.5"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onGenerate}
            disabled={selectedCount === 0}
            className="flex-1 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:py-2.5"
          >
            Gerar lista
          </button>
        </div>
      </div>
    </div>
  )
}
