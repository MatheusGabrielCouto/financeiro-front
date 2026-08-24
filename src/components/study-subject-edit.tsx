"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { ROUTINE_COLORS, getRoutineColor } from "@/lib/routine-colors"
import type { StudySubject } from "@/lib/types"

type StudySubjectEditProps = {
  subject: StudySubject
  onClose: () => void
}

export const StudySubjectEdit = ({ subject, onClose }: StudySubjectEditProps) => {
  const router = useRouter()
  const [title, setTitle] = useState(subject.title)
  const [color, setColor] = useState(subject.color)
  const [weeklyGoalHours, setWeeklyGoalHours] = useState(String(subject.weeklyGoalHours))
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const palette = getRoutineColor(color)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const goalValue = Number(weeklyGoalHours.replace(",", "."))
    if (!title.trim()) {
      setError("Informe um título")
      return
    }
    if (!Number.isFinite(goalValue) || goalValue <= 0) {
      setError("Informe uma meta semanal válida (em horas)")
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch(`/api/proxy/study-subject/${subject.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          color,
          weeklyGoalHours: goalValue,
        }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(
          typeof data.message === "string"
            ? data.message
            : "Não foi possível salvar"
        )
        return
      }
      onClose()
      router.refresh()
    } catch {
      setError("Erro de conexão")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 space-y-3 rounded-xl border border-border/70 bg-background/60 p-3"
      aria-label={`Editar matéria ${subject.title}`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${palette.from} ${palette.to} text-xs font-bold text-white`}
        >
          {title.trim() ? title.trim()[0].toUpperCase() : "?"}
        </span>
        <p className="text-sm font-semibold">Editar matéria</p>
      </div>

      <label className="block space-y-1">
        <span className="text-xs font-medium">Nome</span>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm outline-none ring-accent focus:ring-2"
          aria-label="Nome da matéria"
        />
      </label>

      <label className="block space-y-1">
        <span className="text-xs font-medium">Meta semanal (horas)</span>
        <input
          inputMode="decimal"
          value={weeklyGoalHours}
          onChange={(event) => setWeeklyGoalHours(event.target.value)}
          className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm outline-none ring-accent focus:ring-2"
          aria-label="Meta semanal em horas"
        />
      </label>

      <div className="space-y-1.5">
        <span className="text-xs font-medium">Cor</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Cor da matéria">
          {ROUTINE_COLORS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setColor(item.id)}
              className={`h-7 w-7 rounded-full bg-gradient-to-br ${item.from} ${item.to} transition ${
                color === item.id
                  ? "scale-110 ring-2 ring-offset-2 ring-offset-surface " + item.ring
                  : "opacity-60 hover:opacity-100"
              }`}
              aria-label={item.label}
              aria-pressed={color === item.id}
            />
          ))}
        </div>
      </div>

      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isLoading}
          className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
        >
          {isLoading ? "Salvando…" : "Salvar"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
