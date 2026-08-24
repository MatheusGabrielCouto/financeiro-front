"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { IconStudy } from "@/components/icons"
import { STUDY_SKILLS } from "@/lib/study-skills"
import type { StudySubject } from "@/lib/types"

type PomodoroTimerProps = {
  subjects: StudySubject[]
  initialSubjectId?: string
}

type Mode = "focus" | "break" | "longBreak"

type PersistedState = {
  subjectId: string
  mode: Mode
  endsAt: number | null
  remainingSeconds: number
  running: boolean
  focusMinutes: number
  breakMinutes: number
  longBreakMinutes: number
  cyclesToday: number
  cyclesDateKey: string
  lastLoggedSessionId: string | null
  awaitingBreak: boolean
}

const DEFAULT_FOCUS_MINUTES = 25
const DEFAULT_BREAK_MINUTES = 5
const DEFAULT_LONG_BREAK_MINUTES = 15
const CYCLES_PER_LONG_BREAK = 4
const SOUND_STORAGE_KEY = "pomodoro-sound-enabled"
const STATE_STORAGE_KEY = "nexo-pomodoro-state"

const PRESETS = [
  { id: "classic", label: "25 / 5 / 15", focus: 25, break: 5, longBreak: 15 },
  { id: "deep", label: "50 / 10 / 15", focus: 50, break: 10, longBreak: 15 },
] as const

const formatClock = (totalSeconds: number) => {
  const safe = Math.max(0, totalSeconds)
  const minutes = Math.floor(safe / 60)
    .toString()
    .padStart(2, "0")
  const seconds = (safe % 60).toString().padStart(2, "0")
  return `${minutes}:${seconds}`
}

const localDateKey = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

const modeLabel = (mode: Mode) => {
  if (mode === "focus") return "Foco"
  if (mode === "longBreak") return "Pausa longa"
  return "Pausa"
}

const playBeep = () => {
  try {
    const AudioContextClass =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioContextClass) return

    const ctx = new AudioContextClass()
    const playTone = (startOffset: number) => {
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.connect(gain)
      gain.connect(ctx.destination)
      oscillator.type = "sine"
      oscillator.frequency.value = 880
      const start = ctx.currentTime + startOffset
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2)
      oscillator.start(start)
      oscillator.stop(start + 0.25)
    }
    playTone(0)
    playTone(0.25)
  } catch {
    // ignore
  }
}

const readPersisted = (): PersistedState | null => {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedState
    if (!parsed || typeof parsed !== "object") return null
    return parsed
  } catch {
    return null
  }
}

const writePersisted = (state: PersistedState) => {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore
  }
}

const clearPersisted = () => {
  try {
    localStorage.removeItem(STATE_STORAGE_KEY)
  } catch {
    // ignore
  }
}

export const PomodoroTimer = ({ subjects, initialSubjectId }: PomodoroTimerProps) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const subjectFromQuery = searchParams.get("subject") ?? initialSubjectId
  const rootId = useId()

  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "")
  const [focusMinutes, setFocusMinutes] = useState(DEFAULT_FOCUS_MINUTES)
  const [breakMinutes, setBreakMinutes] = useState(DEFAULT_BREAK_MINUTES)
  const [longBreakMinutes, setLongBreakMinutes] = useState(DEFAULT_LONG_BREAK_MINUTES)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [mode, setMode] = useState<Mode>("focus")
  const [remainingSeconds, setRemainingSeconds] = useState(DEFAULT_FOCUS_MINUTES * 60)
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [running, setRunning] = useState(false)
  const [cyclesToday, setCyclesToday] = useState(0)
  const [cyclesDateKey, setCyclesDateKey] = useState(localDateKey())
  const [awaitingBreak, setAwaitingBreak] = useState(false)
  const [lastLoggedSessionId, setLastLoggedSessionId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailSkill, setDetailSkill] = useState("")
  const [detailTopic, setDetailTopic] = useState("")
  const [detailSaving, setDetailSaving] = useState(false)
  const [logError, setLogError] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const completingRef = useRef(false)
  const originalTitleRef = useRef<string | null>(null)
  const handlePhaseCompleteRef = useRef<() => void>(() => {})
  const phaseContextRef = useRef({
    mode: "focus" as Mode,
    soundEnabled: true,
    subjectId: "",
    focusMinutes: DEFAULT_FOCUS_MINUTES,
    cyclesToday: 0,
    cyclesDateKey: localDateKey(),
  })

  const activeDurationMinutes =
    mode === "focus"
      ? focusMinutes
      : mode === "longBreak"
        ? longBreakMinutes
        : breakMinutes

  const progressPct =
    activeDurationMinutes <= 0
      ? 0
      : Math.min(
          100,
          Math.round(
            ((activeDurationMinutes * 60 - remainingSeconds) / (activeDurationMinutes * 60)) *
              100
          )
        )

  const syncCyclesForToday = useCallback((count: number, dateKey: string) => {
    const today = localDateKey()
    if (dateKey !== today) {
      setCyclesToday(0)
      setCyclesDateKey(today)
      return 0
    }
    setCyclesToday(count)
    setCyclesDateKey(dateKey)
    return count
  }, [])

  useEffect(() => {
    try {
      const storedSound = localStorage.getItem(SOUND_STORAGE_KEY)
      if (storedSound === "0") setSoundEnabled(false)
    } catch {
      // ignore
    }

    const persisted = readPersisted()
    if (persisted) {
      const nextCycles = syncCyclesForToday(
        persisted.cyclesToday ?? 0,
        persisted.cyclesDateKey ?? localDateKey()
      )
      setSubjectId(persisted.subjectId || subjects[0]?.id || "")
      setFocusMinutes(persisted.focusMinutes || DEFAULT_FOCUS_MINUTES)
      setBreakMinutes(persisted.breakMinutes || DEFAULT_BREAK_MINUTES)
      setLongBreakMinutes(persisted.longBreakMinutes || DEFAULT_LONG_BREAK_MINUTES)
      setMode(persisted.mode || "focus")
      setLastLoggedSessionId(persisted.lastLoggedSessionId)
      setAwaitingBreak(Boolean(persisted.awaitingBreak))
      setCyclesToday(nextCycles)

      if (persisted.running && persisted.endsAt) {
        const left = Math.max(0, Math.ceil((persisted.endsAt - Date.now()) / 1000))
        setEndsAt(left > 0 ? persisted.endsAt : null)
        setRemainingSeconds(left)
        if (left > 0) {
          setRunning(true)
        } else {
          setRunning(false)
          window.setTimeout(() => {
            void handlePhaseCompleteRef.current()
          }, 0)
        }
      } else {
        setRunning(false)
        setEndsAt(null)
        setRemainingSeconds(
          persisted.remainingSeconds ||
            (persisted.mode === "focus"
              ? (persisted.focusMinutes || DEFAULT_FOCUS_MINUTES) * 60
              : persisted.mode === "longBreak"
                ? (persisted.longBreakMinutes || DEFAULT_LONG_BREAK_MINUTES) * 60
                : (persisted.breakMinutes || DEFAULT_BREAK_MINUTES) * 60)
        )
      }
    }

    setHydrated(true)
  }, [subjects, syncCyclesForToday])

  useEffect(() => {
    if (subjects.length === 0) return
    setSubjectId((current) => {
      if (subjectFromQuery && subjects.some((subject) => subject.id === subjectFromQuery)) {
        return subjectFromQuery
      }
      return subjects.some((subject) => subject.id === current)
        ? current
        : subjects[0].id
    })
  }, [subjects, subjectFromQuery])

  useEffect(() => {
    if (!hydrated) return

    writePersisted({
      subjectId,
      mode,
      endsAt,
      remainingSeconds,
      running,
      focusMinutes,
      breakMinutes,
      longBreakMinutes,
      cyclesToday,
      cyclesDateKey,
      lastLoggedSessionId,
      awaitingBreak,
    })
  }, [
    hydrated,
    subjectId,
    mode,
    endsAt,
    remainingSeconds,
    running,
    focusMinutes,
    breakMinutes,
    longBreakMinutes,
    cyclesToday,
    cyclesDateKey,
    lastLoggedSessionId,
    awaitingBreak,
  ])

  useEffect(() => {
    if (!running || !endsAt) return

    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setRemainingSeconds(left)
      if (left <= 0) {
        setRunning(false)
        setEndsAt(null)
        void handlePhaseCompleteRef.current()
      }
    }

    tick()
    const interval = window.setInterval(tick, 250)
    return () => window.clearInterval(interval)
  }, [running, endsAt])

  useEffect(() => {
    phaseContextRef.current = {
      mode,
      soundEnabled,
      subjectId,
      focusMinutes,
      cyclesToday,
      cyclesDateKey,
    }
  }, [mode, soundEnabled, subjectId, focusMinutes, cyclesToday, cyclesDateKey])

  useEffect(() => {
    handlePhaseCompleteRef.current = () => {
      void (async () => {
        if (completingRef.current) return
        completingRef.current = true

        const ctx = phaseContextRef.current
        if (ctx.soundEnabled) playBeep()

        if (ctx.mode === "focus") {
          const today = localDateKey()
          const nextCycles = ctx.cyclesDateKey === today ? ctx.cyclesToday + 1 : 1
          setCyclesDateKey(today)
          setCyclesToday(nextCycles)

          setLogError(null)
          let sessionId: string | null = null
          try {
            const response = await fetch(
              `/api/proxy/study-subject/${ctx.subjectId}/session`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ durationMinutes: ctx.focusMinutes }),
              }
            )
            if (!response.ok) {
              const data = await response.json().catch(() => ({}))
              setLogError(
                typeof data.message === "string"
                  ? data.message
                  : "Não foi possível registrar a sessão"
              )
            } else {
              const data = (await response.json()) as { session?: { id: string } }
              sessionId = data.session?.id ?? null
              router.refresh()
            }
          } catch {
            setLogError("Erro de conexão ao registrar a sessão")
          }

          setLastLoggedSessionId(sessionId)
          setAwaitingBreak(true)
          setDetailOpen(false)
          setDetailSkill("")
          setDetailTopic("")
          completingRef.current = false
          return
        }

        setMode("focus")
        setRemainingSeconds(ctx.focusMinutes * 60)
        setAwaitingBreak(false)
        setLastLoggedSessionId(null)
        completingRef.current = false
      })()
    }
  }, [router])

  useEffect(() => {
    if (!hydrated) return

    if (running) {
      if (!originalTitleRef.current) {
        originalTitleRef.current = document.title
      }
      document.title = `${formatClock(remainingSeconds)} · ${modeLabel(mode)}`
      return
    }

    if (originalTitleRef.current) {
      document.title = originalTitleRef.current
      originalTitleRef.current = null
    }
  }, [running, remainingSeconds, mode, hydrated])

  const clampMinutes = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, Math.round(value) || min))

  const startWithDuration = (nextMode: Mode, minutes: number) => {
    const seconds = minutes * 60
    setMode(nextMode)
    setRemainingSeconds(seconds)
    setEndsAt(Date.now() + seconds * 1000)
    setRunning(true)
    setAwaitingBreak(false)
  }

  const handleStartFocus = () => {
    startWithDuration("focus", focusMinutes)
  }

  const handleStartBreak = () => {
    const today = localDateKey()
    const count = cyclesDateKey === today ? cyclesToday : 0
    const useLong = count > 0 && count % CYCLES_PER_LONG_BREAK === 0
    startWithDuration(
      useLong ? "longBreak" : "break",
      useLong ? longBreakMinutes : breakMinutes
    )
    setLastLoggedSessionId(null)
  }

  const handleTogglePause = () => {
    if (running) {
      setRunning(false)
      setEndsAt(null)
      return
    }
    if (remainingSeconds <= 0) return
    setEndsAt(Date.now() + remainingSeconds * 1000)
    setRunning(true)
  }

  const handleReset = () => {
    setRunning(false)
    setEndsAt(null)
    setMode("focus")
    setRemainingSeconds(focusMinutes * 60)
    setAwaitingBreak(false)
    setLastLoggedSessionId(null)
    setLogError(null)
    clearPersisted()
  }

  const handleApplyPreset = (preset: (typeof PRESETS)[number]) => {
    if (running) return
    setFocusMinutes(preset.focus)
    setBreakMinutes(preset.break)
    setLongBreakMinutes(preset.longBreak)
    if (mode === "focus") setRemainingSeconds(preset.focus * 60)
    if (mode === "break") setRemainingSeconds(preset.break * 60)
    if (mode === "longBreak") setRemainingSeconds(preset.longBreak * 60)
  }

  const handleToggleSound = () => {
    setSoundEnabled((current) => {
      const next = !current
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, next ? "1" : "0")
      } catch {
        // ignore
      }
      return next
    })
  }

  const handleSaveDetails = async () => {
    if (!subjectId || !lastLoggedSessionId) return
    setDetailSaving(true)
    setLogError(null)
    try {
      const response = await fetch(
        `/api/proxy/study-subject/${subjectId}/session/${lastLoggedSessionId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            skill: detailSkill,
            topic: detailTopic.trim(),
          }),
        }
      )
      if (!response.ok) {
        setLogError("Não foi possível salvar os detalhes")
        return
      }
      setDetailOpen(false)
      router.refresh()
    } catch {
      setLogError("Erro de conexão")
    } finally {
      setDetailSaving(false)
    }
  }

  if (subjects.length === 0) {
    return (
      <div className="rounded-2xl border border-border/80 bg-surface p-5 text-center shadow-sm shadow-slate-200/40 dark:shadow-none">
        <p className="text-sm font-medium">Crie uma matéria para usar o timer</p>
        <p className="mt-1 text-xs text-muted">
          O Pomodoro registra a sessão direto na matéria escolhida.
        </p>
      </div>
    )
  }

  const canStartFresh =
    !running &&
    !awaitingBreak &&
    mode === "focus" &&
    remainingSeconds === focusMinutes * 60

  return (
    <div
      id="pomodoro-timer"
      className="rounded-2xl border border-border/80 bg-surface p-5 shadow-sm shadow-slate-200/40 dark:shadow-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-accent">
            <IconStudy className="h-4 w-4" />
          </span>
          <h2 className="text-base font-semibold">Pomodoro</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={subjectId}
            onChange={(event) => setSubjectId(event.target.value)}
            disabled={running}
            className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium outline-none ring-accent focus:ring-2 disabled:opacity-60"
            aria-label="Matéria do ciclo de foco"
          >
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleToggleSound}
            className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Desativar som" : "Ativar som"}
          >
            {soundEnabled ? "Som ligado" : "Som desligado"}
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={running}
            onClick={() => handleApplyPreset(preset)}
            className="rounded-full border border-border px-3 py-1 text-xs font-semibold transition hover:bg-accent-soft/40 disabled:opacity-50"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-border/60 py-3 text-xs">
        <label className="flex items-center gap-1.5 font-medium text-muted">
          Foco
          <input
            type="number"
            min={1}
            max={90}
            value={focusMinutes}
            disabled={running}
            onChange={(event) => {
              const next = clampMinutes(Number(event.target.value), 1, 90)
              setFocusMinutes(next)
              if (!running && mode === "focus" && !awaitingBreak) {
                setRemainingSeconds(next * 60)
              }
            }}
            className="w-14 rounded-lg border border-border bg-background px-2 py-1 text-xs outline-none ring-accent focus:ring-2 disabled:opacity-60"
            aria-label="Minutos de foco"
          />
          min
        </label>
        <label className="flex items-center gap-1.5 font-medium text-muted">
          Pausa
          <input
            type="number"
            min={1}
            max={60}
            value={breakMinutes}
            disabled={running}
            onChange={(event) =>
              setBreakMinutes(clampMinutes(Number(event.target.value), 1, 60))
            }
            className="w-14 rounded-lg border border-border bg-background px-2 py-1 text-xs outline-none ring-accent focus:ring-2 disabled:opacity-60"
            aria-label="Minutos de pausa"
          />
          min
        </label>
        <label className="flex items-center gap-1.5 font-medium text-muted">
          Pausa longa
          <input
            type="number"
            min={5}
            max={45}
            value={longBreakMinutes}
            disabled={running}
            onChange={(event) =>
              setLongBreakMinutes(clampMinutes(Number(event.target.value), 5, 45))
            }
            className="w-14 rounded-lg border border-border bg-background px-2 py-1 text-xs outline-none ring-accent focus:ring-2 disabled:opacity-60"
            aria-label="Minutos de pausa longa"
          />
          min
        </label>
      </div>

      <div className="mt-5 flex flex-col items-center">
        <div className="mb-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100 dark:bg-white/5">
          <div
            className={`h-full rounded-full transition-all ${
              mode === "focus" ? "bg-accent" : "bg-teal-500"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted">
          {modeLabel(mode)}
          {running ? " · em andamento" : awaitingBreak ? " · concluído" : ""}
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-5xl font-semibold tabular-nums">
          {formatClock(remainingSeconds)}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {canStartFresh ? (
            <button
              type="button"
              onClick={handleStartFocus}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              Iniciar foco ({focusMinutes}min)
            </button>
          ) : awaitingBreak ? (
            <button
              type="button"
              onClick={handleStartBreak}
              className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover"
            >
              Iniciar{" "}
              {cyclesToday > 0 && cyclesToday % CYCLES_PER_LONG_BREAK === 0
                ? `pausa longa (${longBreakMinutes}min)`
                : `pausa (${breakMinutes}min)`}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleTogglePause}
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
            >
              {running ? "Pausar" : "Retomar"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-muted transition hover:bg-slate-50 dark:hover:bg-slate-900/50"
          >
            Reiniciar
          </button>
        </div>

        {cyclesToday > 0 ? (
          <p className="mt-3 text-xs text-muted">
            {cyclesToday} {cyclesToday === 1 ? "ciclo concluído" : "ciclos concluídos"} hoje
            {cyclesToday % CYCLES_PER_LONG_BREAK === 0
              ? " · próxima pausa longa"
              : ` · pausa longa em ${CYCLES_PER_LONG_BREAK - (cyclesToday % CYCLES_PER_LONG_BREAK)}`}
          </p>
        ) : null}
      </div>

      {awaitingBreak ? (
        <div className="mt-5 rounded-xl border border-accent/30 bg-accent-soft/40 p-4 dark:bg-accent-soft/10">
          <p className="text-sm font-semibold">Sessão registrada automaticamente</p>
          <p className="mt-1 text-xs text-muted">
            {focusMinutes} min em{" "}
            {subjects.find((subject) => subject.id === subjectId)?.title ?? "matéria"}
            . Pode acrescentar skill e tópico, ou seguir para a pausa.
          </p>

          {lastLoggedSessionId ? (
            <div className="mt-3">
              {!detailOpen ? (
                <button
                  type="button"
                  onClick={() => setDetailOpen(true)}
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Adicionar skill / tópico
                </button>
              ) : (
                <div className="space-y-2" aria-labelledby={`${rootId}-details`}>
                  <p id={`${rootId}-details`} className="text-xs font-medium">
                    Detalhes da sessão
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {STUDY_SKILLS.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() =>
                          setDetailSkill((current) =>
                            current === skill.id ? "" : skill.id
                          )
                        }
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          detailSkill === skill.id
                            ? "bg-accent text-white"
                            : "border border-border bg-background hover:bg-accent-soft/40"
                        }`}
                      >
                        {skill.label}
                      </button>
                    ))}
                  </div>
                  <input
                    value={detailTopic}
                    onChange={(event) => setDetailTopic(event.target.value)}
                    placeholder="Tópico (opcional)"
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs outline-none ring-accent focus:ring-2"
                    aria-label="Tópico da sessão"
                  />
                  <button
                    type="button"
                    onClick={handleSaveDetails}
                    disabled={detailSaving}
                    className="rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {detailSaving ? "Salvando…" : "Salvar detalhes"}
                  </button>
                </div>
              )}
            </div>
          ) : null}

          {logError ? (
            <p className="mt-2 text-xs text-danger" role="alert">
              {logError}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
