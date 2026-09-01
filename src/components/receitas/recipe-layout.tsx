import Link from "next/link"
import type { ReactNode } from "react"
import { IconPlus } from "@/components/icons"

type RecipePageHeaderProps = {
  title: string
  subtitle?: string
  eyebrow?: string
  stats?: { label: string; value: string | number }[]
  actions?: ReactNode
}

export const RecipePageHeader = ({
  title,
  subtitle,
  eyebrow = "Vida pessoal",
  stats,
  actions,
}: RecipePageHeaderProps) => (
  <section className="recipe-hero overflow-hidden rounded-3xl border border-border/60">
    <div className="px-4 py-5 sm:px-6 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
            {eyebrow}
          </p>
          <h1 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">{subtitle}</p>
          ) : null}
        </div>

        {actions ? (
          <div className="hidden shrink-0 sm:block">{actions}</div>
        ) : null}
      </div>

      {stats && stats.length > 0 ? (
        <div className="recipe-chip-scroll mt-5 sm:mt-6">
          {stats.map((stat) => (
            <article
              key={stat.label}
              className="recipe-section-card min-w-[7rem] shrink-0 px-4 py-3 sm:min-w-[8rem]"
            >
              <p className="text-xs text-muted">{stat.label}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight sm:text-2xl">
                {stat.value}
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  </section>
)

type RecipeQuickLinkProps = {
  href: string
  emoji?: string
  title: string
  meta: string
  accentClass?: string
}

export const RecipeQuickLink = ({
  href,
  emoji = "🍽️",
  title,
  meta,
  accentClass = "bg-accent-soft/50",
}: RecipeQuickLinkProps) => (
  <Link
    href={href}
    className="recipe-section-card interactive-lift flex w-[11.5rem] items-center gap-3 px-3.5 py-3 sm:w-[13rem]"
  >
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl ${accentClass}`}
      aria-hidden
    >
      {emoji}
    </span>
    <span className="min-w-0">
      <span className="block truncate text-sm font-semibold">{title}</span>
      <span className="mt-0.5 block truncate text-xs text-muted">{meta}</span>
    </span>
  </Link>
)

type RecipeSectionHeaderProps = {
  eyebrow?: string
  title: string
  action?: ReactNode
  id?: string
}

export const RecipeSectionHeader = ({
  eyebrow,
  title,
  action,
  id,
}: RecipeSectionHeaderProps) => (
  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
    <div>
      {eyebrow ? (
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted">
          {eyebrow}
        </p>
      ) : null}
      <h2
        id={id}
        className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight sm:text-xl"
      >
        {title}
      </h2>
    </div>
    {action}
  </div>
)

export const RecipeMobileFab = () => (
  <Link
    href="/pessoal/receitas/nova"
    className="interactive-lift fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-white shadow-lg shadow-accent/25 transition hover:bg-accent-hover sm:hidden"
    aria-label="Nova receita"
    tabIndex={0}
  >
    <IconPlus className="h-6 w-6" />
  </Link>
)

type RecipeMetaPillProps = {
  label: string
  value: string | number
  highlight?: boolean
  className?: string
}

export const RecipeMetaPill = ({
  label,
  value,
  highlight = false,
  className = "",
}: RecipeMetaPillProps) => (
  <span
    className={`recipe-meta-pill ${highlight ? "border-amber-300/50 bg-amber-500/10 text-amber-700 dark:text-amber-300" : ""} ${className}`.trim()}
  >
    <span className="text-muted">{label}</span>
    <span>{value}</span>
  </span>
)

type RecipeSectionCardProps = {
  children: ReactNode
  className?: string
  id?: string
}

export const RecipeSectionCard = ({ children, className = "", id }: RecipeSectionCardProps) => (
  <section id={id} className={`recipe-section-card p-4 sm:p-5 ${className}`}>
    {children}
  </section>
)
