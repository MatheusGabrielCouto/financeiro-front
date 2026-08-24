"use client"

type RecipePrintButtonProps = {
  className?: string
}

export const RecipePrintButton = ({ className }: RecipePrintButtonProps) => {
  const handlePrint = () => {
    window.print()
  }

  return (
    <button
      type="button"
      onClick={handlePrint}
      className={className}
      aria-label="Imprimir receita"
    >
      Imprimir
    </button>
  )
}
