"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { IconTrash } from "@/components/icons"

type RecipeClearBookButtonProps = {
  recipeCount: number
  className?: string
}

const defaultClassName =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200/70 bg-rose-500/10 px-3 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/30 dark:text-rose-300"

export const RecipeClearBookButton = ({
  recipeCount,
  className,
}: RecipeClearBookButtonProps) => {
  const router = useRouter()
  const [isClearing, setIsClearing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClear = async () => {
    if (recipeCount === 0 || isClearing) return

    const confirmed = window.confirm(
      `Excluir todas as ${recipeCount} receita(s) do livro?\n\nEsta ação não pode ser desfeita. Exporte antes se quiser guardar uma cópia.`
    )
    if (!confirmed) return

    const doubleCheck = window.confirm(
      "Confirma limpar o livro de receitas por completo?"
    )
    if (!doubleCheck) return

    setIsClearing(true)
    setError(null)

    try {
      const response = await fetch("/api/proxy/recipe", {
        method: "DELETE",
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(
          typeof data.message === "string"
            ? data.message
            : "Não foi possível limpar o livro"
        )
      }

      router.refresh()
    } catch (clearError) {
      setError(
        clearError instanceof Error
          ? clearError.message
          : "Não foi possível limpar o livro"
      )
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClear}
        disabled={recipeCount === 0 || isClearing}
        aria-label="Limpar livro de receitas"
        title={error ?? undefined}
        className={className ?? defaultClassName}
      >
        <IconTrash className="h-4 w-4 shrink-0" aria-hidden />
        {isClearing ? "Limpando…" : "Limpar livro"}
      </button>
      {error ? (
        <p className="col-span-2 text-xs text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      ) : null}
    </>
  )
}
