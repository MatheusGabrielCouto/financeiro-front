"use client"

import { useEffect, useState } from "react"

const SECTIONS = [
  { id: "ingredientes", label: "Ingredientes", shortLabel: "Itens" },
  { id: "preparo", label: "Preparo", shortLabel: "Passos" },
  { id: "resumo", label: "Resumo", shortLabel: "Sobre" },
  { id: "fotos", label: "Fotos", shortLabel: "Fotos" },
  { id: "anotacoes", label: "Anotações", shortLabel: "Notas" },
  { id: "historico", label: "Histórico", shortLabel: "Feitos" },
] as const

export const RecipeDetailNav = () => {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0, 0.2, 0.5, 1] }
    )

    SECTIONS.forEach((section) => {
      const element = document.getElementById(section.id)
      if (element) observer.observe(element)
    })

    return () => observer.disconnect()
  }, [])

  const handleClick = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    element?.scrollIntoView({ behavior: "smooth", block: "start" })
    setActiveId(sectionId)
  }

  return (
    <nav
      className="recipe-chip-scroll sticky top-0 z-20 -mx-1 border-y border-border/60 bg-background/92 py-2.5 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:top-0 sm:border-b sm:border-t-0 sm:py-3"
      aria-label="Seções da receita"
    >
      {SECTIONS.map((section) => {
        const isActive = activeId === section.id

        return (
          <button
            key={section.id}
            type="button"
            onClick={() => handleClick(section.id)}
            aria-current={isActive ? "true" : undefined}
            className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition sm:px-4 ${
              isActive
                ? "bg-accent text-white shadow-sm shadow-accent/20"
                : "border border-border/80 bg-background text-foreground hover:bg-accent-soft/40"
            }`}
          >
            <span className="sm:hidden">{section.shortLabel}</span>
            <span className="hidden sm:inline">{section.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
