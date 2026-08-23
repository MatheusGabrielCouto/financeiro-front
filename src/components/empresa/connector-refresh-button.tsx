"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"

type ConnectorRefreshButtonProps = {
  className?: string
}

export const ConnectorRefreshButton = ({ className = "" }: ConnectorRefreshButtonProps) => {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [label, setLabel] = useState("Verificar de novo")

  const handleClick = () => {
    setLabel("Verificando...")
    startTransition(() => {
      router.refresh()
      setTimeout(() => setLabel("Verificar de novo"), 600)
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={className}
      aria-label="Verificar status das aplicações novamente"
    >
      {isPending ? "Verificando..." : label}
    </button>
  )
}
