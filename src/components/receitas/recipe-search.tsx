"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { IconSearch } from "@/components/icons"

type RecipeSearchProps = {
  initialValue: string
}

export const RecipeSearch = ({ initialValue }: RecipeSearchProps) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [value, setValue] = useState(initialValue)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => setValue(initialValue), [initialValue])

  const handleChange = (next: string) => {
    setValue(next)

    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString())
      const trimmed = next.trim()
      if (trimmed) {
        params.set("q", trimmed)
      } else {
        params.delete("q")
      }
      router.push(`/pessoal/receitas?${params.toString()}`)
    }, 350)
  }

  const handleClear = () => {
    setValue("")
    const params = new URLSearchParams(searchParams.toString())
    params.delete("q")
    router.push(`/pessoal/receitas?${params.toString()}`)
  }

  return (
    <div className="relative">
      <IconSearch
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        placeholder="Buscar receita, ingrediente..."
        type="search"
        enterKeyHint="search"
        className="w-full rounded-2xl border border-border/80 bg-background py-3.5 pl-11 pr-11 text-sm outline-none ring-accent transition placeholder:text-muted/80 focus:border-accent/40 focus:ring-2"
        aria-label="Buscar receita"
      />
      {value ? (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl text-muted transition hover:bg-accent-soft/50 hover:text-foreground"
          aria-label="Limpar busca"
        >
          ✕
        </button>
      ) : null}
    </div>
  )
}
