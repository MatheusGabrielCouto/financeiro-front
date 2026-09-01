import { formatDate } from "@/lib/format"
import type { RecipeCookHistoryItem } from "@/lib/types"

type RecipeHistoryListProps = {
  history: RecipeCookHistoryItem[]
}

export const RecipeHistoryList = ({ history }: RecipeHistoryListProps) => {
  if (history.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center">
        <p className="text-sm text-muted">Você ainda não concluiu esta receita no modo preparo</p>
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {history.map((item, index) => (
        <li
          key={item.id}
          className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/40 px-4 py-3.5"
        >
          <div className="min-w-0">
            <p className="text-sm font-semibold">Preparo #{history.length - index}</p>
            <p className="mt-0.5 text-xs text-muted">{formatDate(item.completedAt)}</p>
          </div>
          {item.durationMinutes ? (
            <span className="shrink-0 rounded-full bg-accent-soft/60 px-3 py-1 text-xs font-semibold text-accent">
              {item.durationMinutes} min
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
