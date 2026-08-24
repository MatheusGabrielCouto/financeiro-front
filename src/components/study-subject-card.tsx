"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { IconStudy, IconTrash } from "@/components/icons"
import { ProxyActionButton } from "@/components/proxy-action-button"
import { StudySessionForm } from "@/components/study-session-form"
import { StudySubjectEdit } from "@/components/study-subject-edit"
import { getRoutineColor } from "@/lib/routine-colors"
import { formatDateKey } from "@/lib/format"
import { getStudySkillLabel } from "@/lib/study-skills"
import type { StudySession, StudySubject } from "@/lib/types"

type StudySubjectCardProps = {
  subject: StudySubject
  sessions: StudySession[]
}

export const StudySubjectCard = ({ subject, sessions }: StudySubjectCardProps) => {
  const router = useRouter()
  const isArchived = Boolean(subject.archivedAt)
  const isComplete = subject.weekProgressPct >= 100
  const palette = getRoutineColor(subject.color)
  const weekHours = (subject.weekMinutes / 60).toFixed(1)
  const [showLogForm, setShowLogForm] = useState(false)
  const [editing, setEditing] = useState(false)
  const [expandedHistory, setExpandedHistory] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const visibleSessions = expandedHistory ? sessions.slice(0, 15) : sessions.slice(0, 5)
  const canExpand = sessions.length > 5

  const skillBreakdown = Object.entries(
    sessions.reduce<Record<string, number>>((acc, session) => {
      if (!session.skill) return acc
      acc[session.skill] = (acc[session.skill] ?? 0) + session.durationMinutes
      return acc
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)

  const handleDeleteSession = async (sessionId: string) => {
    setDeletingId(sessionId)
    try {
      const response = await fetch(
        `/api/proxy/study-subject/${subject.id}/session/${sessionId}`,
        { method: "DELETE" }
      )
      if (response.ok) router.refresh()
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <li
      className={`rounded-2xl border p-4 ${
        isArchived ? "border-border/60 opacity-70" : "border-border/80"
      } ${isComplete ? "bg-emerald-50/60 dark:bg-emerald-500/5" : "bg-surface"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${palette.from} ${palette.to} text-white`}
          >
            <IconStudy className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{subject.title}</p>
            <p className="text-xs text-muted">
              {weekHours}h / {subject.weeklyGoalHours}h esta semana
              {isComplete ? " · meta batida" : ""}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!isArchived ? (
            <Link
              href={`/pessoal/estudos?subject=${subject.id}#pomodoro-timer`}
              className="rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-hover"
              aria-label={`Focar em ${subject.title}`}
            >
              Focar
            </Link>
          ) : null}
          {!isArchived ? (
            <button
              type="button"
              onClick={() => setEditing((current) => !current)}
              className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold transition hover:bg-accent-soft/40"
              aria-expanded={editing}
            >
              {editing ? "Fechar" : "Editar"}
            </button>
          ) : null}
          {isArchived ? (
            <ProxyActionButton
              path={`/study-subject/${subject.id}/restore`}
              method="POST"
              label="Reativar"
              loadingLabel="Reativando..."
              variant="ghost"
              ariaLabel={`Reativar matéria ${subject.title}`}
            />
          ) : (
            <ProxyActionButton
              path={`/study-subject/${subject.id}/archive`}
              method="POST"
              label="Pausar"
              loadingLabel="Pausando..."
              variant="ghost"
              ariaLabel={`Pausar matéria ${subject.title}`}
            />
          )}
          <ProxyActionButton
            path={`/study-subject/${subject.id}`}
            method="DELETE"
            label="Excluir"
            loadingLabel="Excluindo..."
            confirmTitle="Excluir matéria"
            confirmMessage={`Excluir "${subject.title}" e todo o histórico de sessões?`}
            variant="danger"
            ariaLabel={`Excluir matéria ${subject.title}`}
          />
        </div>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
        <div
          className={`h-full rounded-full ${
            isComplete ? "bg-emerald-500" : "bg-accent"
          }`}
          style={{ width: `${Math.min(subject.weekProgressPct, 100)}%` }}
        />
      </div>

      {editing && !isArchived ? (
        <StudySubjectEdit subject={subject} onClose={() => setEditing(false)} />
      ) : null}

      {!isArchived ? (
        <div className="mt-3">
          {!showLogForm ? (
            <button
              type="button"
              onClick={() => setShowLogForm(true)}
              className="text-xs font-semibold text-accent hover:underline"
            >
              + Registrar sessão
            </button>
          ) : (
            <div className="space-y-2">
              <StudySessionForm subjectId={subject.id} compact />
              <button
                type="button"
                onClick={() => setShowLogForm(false)}
                className="text-xs font-medium text-muted hover:underline"
              >
                Fechar
              </button>
            </div>
          )}
        </div>
      ) : null}

      {skillBreakdown.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-3">
          {skillBreakdown.map(([skill, minutes]) => (
            <span
              key={skill}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:bg-white/5 dark:text-slate-300"
            >
              {getStudySkillLabel(skill)} · {minutes}min
            </span>
          ))}
        </div>
      ) : null}

      {visibleSessions.length > 0 ? (
        <ul
          className={`mt-3 space-y-1 pt-3 ${
            skillBreakdown.length > 0 ? "" : "border-t border-border/60"
          }`}
        >
          {visibleSessions.map((session) => (
            <li
              key={session.id}
              className="flex items-center justify-between gap-2 text-xs text-muted"
            >
              <span className="min-w-0 truncate">
                {formatDateKey(session.date)}
                {session.skill ? ` · ${getStudySkillLabel(session.skill)}` : ""}
                {session.topic ? ` · ${session.topic}` : ""}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span>{session.durationMinutes} min</span>
                <button
                  type="button"
                  onClick={() => handleDeleteSession(session.id)}
                  disabled={deletingId === session.id}
                  className="rounded p-0.5 text-danger/80 transition hover:bg-danger/10 hover:text-danger disabled:opacity-50"
                  aria-label="Excluir sessão"
                >
                  <IconTrash className="h-3.5 w-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      {canExpand ? (
        <button
          type="button"
          onClick={() => setExpandedHistory((current) => !current)}
          className="mt-2 text-xs font-semibold text-accent hover:underline"
        >
          {expandedHistory ? "Ver menos" : `Ver mais (${Math.min(sessions.length, 15)})`}
        </button>
      ) : null}
    </li>
  )
}
