"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { IconTrash } from "@/components/icons"

type RecipeClearBookButtonProps = {
  recipeCount: number
  className?: string
}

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
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleClear}
        disabled={recipeCount === 0 || isClearing}
        aria-label="Limpar livro de receitas"
        className={
          className ??
          "inline-flex items-center gap-1.5 font-semibold text-rose-200 underline-offset-4 hover:underline disabled:opacity-50"
        }
      >
        <IconTrash className="h-4 w-4" />
        {isClearing ? "Limpando…" : "Limpar livro"}
      </button>
      {error ? <span className="text-xs text-rose-300">{error}</span> : null}
    </span>
  )
}
