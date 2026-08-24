"use client"

import Link from "next/link"
import { FormEvent, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { IconPlus, IconTrash } from "@/components/icons"
import { formatRecipeDuration, RECIPE_DIFFICULTY_LABELS } from "@/lib/recipe-labels"
import { getRecipeCategoryVisual } from "@/lib/recipe-colors"
import type {
  CreateRecipeBody,
  Recipe,
  RecipeCategory,
  RecipeDifficulty,
  RecipeIngredientInput,
  RecipeStepInput,
} from "@/lib/types"

type IngredientDraft = RecipeIngredientInput & { key: string }
type StepDraft = RecipeStepInput & { key: string }
type IngredientGroupDraft = {
  key: string
  label: string
  items: IngredientDraft[]
}

type RecipeFormProps = {
  categories: RecipeCategory[]
  initial?: Recipe
  cancelHref?: string
}

const createKey = () => Math.random().toString(36).slice(2)

const emptyIngredient = (): IngredientDraft => ({
  key: createKey(),
  name: "",
  quantity: "",
  unit: "",
  groupLabel: "",
})

const emptyStep = (): StepDraft => ({
  key: createKey(),
  instruction: "",
  timerMinutes: null,
})

const emptyGroup = (label = ""): IngredientGroupDraft => ({
  key: createKey(),
  label,
  items: [emptyIngredient()],
})

const groupIngredientsFromInitial = (
  ingredients: RecipeIngredientInput[]
): IngredientGroupDraft[] => {
  if (ingredients.length === 0) return [emptyGroup()]

  const groups: IngredientGroupDraft[] = []
  for (const item of ingredients) {
    const label = item.groupLabel?.trim() || ""
    const last = groups[groups.length - 1]
    if (last && last.label === label) {
      last.items.push({ ...item, key: createKey() })
      continue
    }
    groups.push({
      key: createKey(),
      label,
      items: [{ ...item, key: createKey() }],
    })
  }
  return groups
}

const moveArrayItem = <T,>(items: T[], from: number, to: number) => {
  if (to < 0 || to >= items.length) return items
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

const DIFFICULTY_OPTIONS: { value: RecipeDifficulty; label: string }[] = [
  { value: "EASY", label: RECIPE_DIFFICULTY_LABELS.EASY },
  { value: "MEDIUM", label: RECIPE_DIFFICULTY_LABELS.MEDIUM },
  { value: "HARD", label: RECIPE_DIFFICULTY_LABELS.HARD },
]

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none ring-accent transition focus:ring-2"

const sectionClass = "space-y-4 rounded-2xl border border-border/70 bg-surface p-5 md:p-6"

type RecipeFormPreviewProps = {
  title: string
  description: string
  category: RecipeCategory | null
  difficulty: RecipeDifficulty | ""
  servings: string
  prepMinutes: string
  cookMinutes: string
  ingredientCount: number
  stepCount: number
}

const RecipeFormPreview = ({
  title,
  description,
  category,
  difficulty,
  servings,
  prepMinutes,
  cookMinutes,
  ingredientCount,
  stepCount,
}: RecipeFormPreviewProps) => {
  const visual = getRecipeCategoryVisual(category?.color ?? "violet")
  const duration = formatRecipeDuration(
    prepMinutes ? Number(prepMinutes) : null,
    cookMinutes ? Number(cookMinutes) : null
  )

  return (
    <div className="space-y-4 rounded-2xl border border-border/70 bg-surface p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Prévia</p>

      <div
        className={`overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br ${visual.placeholder}`}
      >
        <div className="flex aspect-[4/3] flex-col items-center justify-center px-4 text-center">
          <span className="text-4xl" aria-hidden>
            {category?.emoji ?? "🍽️"}
          </span>
          <p className="mt-3 font-[family-name:var(--font-display)] text-base font-semibold tracking-tight">
            {title.trim() || "Título da receita"}
          </p>
          {category ? (
            <p className={`mt-1 text-xs font-medium ${visual.label}`}>{category.name}</p>
          ) : null}
        </div>
      </div>

      {description.trim() ? (
        <p className="line-clamp-3 text-sm leading-relaxed text-muted">{description.trim()}</p>
      ) : (
        <p className="text-sm text-muted">A descrição aparece aqui quando você preencher.</p>
      )}

      <ul className="space-y-2 text-sm">
        <li className="flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2 ring-1 ring-border/80">
          <span className="text-muted">Ingredientes</span>
          <span className="font-semibold">{ingredientCount}</span>
        </li>
        <li className="flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2 ring-1 ring-border/80">
          <span className="text-muted">Passos</span>
          <span className="font-semibold">{stepCount}</span>
        </li>
        {duration ? (
          <li className="flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2 ring-1 ring-border/80">
            <span className="text-muted">Tempo total</span>
            <span className="font-semibold">{duration}</span>
          </li>
        ) : null}
        {servings ? (
          <li className="flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2 ring-1 ring-border/80">
            <span className="text-muted">Porções</span>
            <span className="font-semibold">{servings}</span>
          </li>
        ) : null}
        {difficulty ? (
          <li className="flex items-center justify-between gap-3 rounded-xl bg-background px-3 py-2 ring-1 ring-border/80">
            <span className="text-muted">Dificuldade</span>
            <span className="font-semibold">{RECIPE_DIFFICULTY_LABELS[difficulty]}</span>
          </li>
        ) : null}
      </ul>
    </div>
  )
}

export const RecipeForm = ({ categories, initial, cancelHref }: RecipeFormProps) => {
  const router = useRouter()
  const isEditing = Boolean(initial)

  const [title, setTitle] = useState(initial?.title ?? "")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [servings, setServings] = useState(initial?.servings?.toString() ?? "")
  const [prepMinutes, setPrepMinutes] = useState(initial?.prepMinutes?.toString() ?? "")
  const [cookMinutes, setCookMinutes] = useState(initial?.cookMinutes?.toString() ?? "")
  const [difficulty, setDifficulty] = useState<RecipeDifficulty | "">(
    initial?.difficulty ?? ""
  )
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "")
  const [ingredientGroups, setIngredientGroups] = useState<IngredientGroupDraft[]>(
    initial?.ingredients.length
      ? groupIngredientsFromInitial(initial.ingredients)
      : [emptyGroup()]
  )
  const [steps, setSteps] = useState<StepDraft[]>(
    initial?.steps.length
      ? initial.steps.map((item) => ({ ...item, key: item.id }))
      : [emptyStep()]
  )
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === categoryId) ?? null,
    [categories, categoryId]
  )

  const flatIngredients = useMemo(
    () =>
      ingredientGroups.flatMap((group) =>
        group.items.map((item) => ({
          ...item,
          groupLabel: group.label.trim() || null,
        }))
      ),
    [ingredientGroups]
  )

  const validIngredientCount = flatIngredients.filter((item) => item.name.trim()).length
  const validStepCount = steps.filter((item) => item.instruction.trim()).length

  const backHref =
    cancelHref ?? (isEditing ? `/pessoal/receitas/${initial!.id}` : "/pessoal/receitas")

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError("Informe o título da receita")
      return
    }

    const validIngredients = flatIngredients.filter((item) => item.name.trim())
    const validSteps = steps.filter((item) => item.instruction.trim())

    const body: CreateRecipeBody = {
      title: title.trim(),
      description: description.trim(),
      servings: servings ? Number(servings) : null,
      prepMinutes: prepMinutes ? Number(prepMinutes) : null,
      cookMinutes: cookMinutes ? Number(cookMinutes) : null,
      difficulty: difficulty || null,
      categoryId: categoryId || null,
      ingredients: validIngredients.map((item, index) => ({
        name: item.name.trim(),
        quantity: item.quantity?.trim() || null,
        unit: item.unit?.trim() || null,
        groupLabel: item.groupLabel?.trim() || null,
        sortOrder: index,
      })),
      steps: validSteps.map((item, index) => ({
        instruction: item.instruction.trim(),
        timerMinutes: item.timerMinutes ?? null,
        sortOrder: index,
      })),
    }

    setIsLoading(true)
    try {
      const response = await fetch(
        isEditing ? `/api/proxy/recipe/${initial!.id}` : "/api/proxy/recipe",
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      )

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(typeof data.message === "string" ? data.message : "Erro ao salvar receita")
        return
      }

      const saved = (await response.json()) as Recipe
      router.push(`/pessoal/receitas/${saved.id}`)
      router.refresh()
    } catch {
      setError("Erro ao salvar receita")
    } finally {
      setIsLoading(false)
    }
  }

  const previewProps: RecipeFormPreviewProps = {
    title,
    description,
    category: selectedCategory,
    difficulty,
    servings,
    prepMinutes,
    cookMinutes,
    ingredientCount: validIngredientCount,
    stepCount: validStepCount,
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="xl:hidden">
        <RecipeFormPreview {...previewProps} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_17rem] xl:items-start">
        <div className="space-y-6">
          <section className={sectionClass} aria-labelledby="recipe-general-heading">
            <div>
              <h2
                id="recipe-general-heading"
                className="font-[family-name:var(--font-display)] text-base font-semibold"
              >
                Informações gerais
              </h2>
              <p className="mt-1 text-sm text-muted">
                Nome, coleção e tempos — o essencial para encontrar a receita depois.
              </p>
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Título</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={fieldClass}
                placeholder="Ex.: Cappuccino clássico"
                aria-label="Título da receita"
                autoFocus={!isEditing}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Descrição</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={`${fieldClass} min-h-24 resize-y`}
                placeholder="Resumo do sabor, copo ideal ou dica rápida..."
                aria-label="Descrição da receita"
              />
            </label>

            <div className="space-y-2">
              <span className="text-sm font-medium">Categoria</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Categoria da receita">
                <button
                  type="button"
                  onClick={() => setCategoryId("")}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    !categoryId
                      ? "bg-accent text-white"
                      : "border border-border bg-background text-foreground hover:bg-accent-soft/40"
                  }`}
                  aria-pressed={!categoryId}
                >
                  Sem categoria
                </button>
                {categories.map((category) => {
                  const visual = getRecipeCategoryVisual(category.color)
                  const isActive = categoryId === category.id

                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setCategoryId(category.id)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                        isActive ? visual.chipActive : visual.chip
                      }`}
                      aria-pressed={isActive}
                    >
                      {category.emoji} {category.name}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium">Dificuldade</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Dificuldade da receita">
                <button
                  type="button"
                  onClick={() => setDifficulty("")}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    !difficulty
                      ? "bg-accent text-white"
                      : "border border-border bg-background hover:bg-accent-soft/40"
                  }`}
                  aria-pressed={!difficulty}
                >
                  Não informada
                </button>
                {DIFFICULTY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setDifficulty(option.value)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      difficulty === option.value
                        ? "bg-accent text-white"
                        : "border border-border bg-background hover:bg-accent-soft/40"
                    }`}
                    aria-pressed={difficulty === option.value}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Porções</span>
                <input
                  type="number"
                  min={1}
                  value={servings}
                  onChange={(event) => setServings(event.target.value)}
                  className={fieldClass}
                  placeholder="1"
                  aria-label="Porções"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Preparo (min)</span>
                <input
                  type="number"
                  min={0}
                  value={prepMinutes}
                  onChange={(event) => setPrepMinutes(event.target.value)}
                  className={fieldClass}
                  placeholder="5"
                  aria-label="Tempo de preparo em minutos"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-medium">Cozimento (min)</span>
                <input
                  type="number"
                  min={0}
                  value={cookMinutes}
                  onChange={(event) => setCookMinutes(event.target.value)}
                  className={fieldClass}
                  placeholder="0"
                  aria-label="Tempo de cozimento em minutos"
                />
              </label>
            </div>
          </section>

          <section className={sectionClass} aria-labelledby="recipe-ingredients-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="recipe-ingredients-heading"
                  className="font-[family-name:var(--font-display)] text-base font-semibold"
                >
                  Ingredientes
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Quantidade, unidade e nome. Agrupe por seção quando fizer sentido.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIngredientGroups((current) => [...current, emptyGroup("Novo grupo")])}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-semibold transition hover:bg-accent-soft/40"
                  aria-label="Adicionar seção"
                >
                  Nova seção
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setIngredientGroups((current) => {
                      if (current.length === 0) return [emptyGroup()]
                      const next = [...current]
                      const last = next[next.length - 1]
                      next[next.length - 1] = {
                        ...last,
                        items: [...last.items, emptyIngredient()],
                      }
                      return next
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-semibold transition hover:bg-accent-soft/40"
                  aria-label="Adicionar ingrediente"
                >
                  <IconPlus className="h-4 w-4" />
                  Adicionar
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {ingredientGroups.map((group, groupIndex) => (
                <div
                  key={group.key}
                  className="space-y-3 rounded-2xl border border-border/70 bg-background/40 p-4"
                >
                  <div className="flex flex-wrap items-end gap-2">
                    <label className="min-w-0 flex-1 space-y-1.5">
                      <span className="text-sm font-medium">Seção (opcional)</span>
                      <input
                        value={group.label}
                        onChange={(event) =>
                          setIngredientGroups((current) =>
                            current.map((row, index) =>
                              index === groupIndex
                                ? { ...row, label: event.target.value }
                                : row
                            )
                          )
                        }
                        className={fieldClass}
                        placeholder="Ex.: Base de espresso"
                        aria-label={`Nome da seção ${groupIndex + 1}`}
                      />
                    </label>
                    {ingredientGroups.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setIngredientGroups((current) =>
                            current.filter((_, index) => index !== groupIndex)
                          )
                        }
                        className="rounded-xl border border-border px-3 py-2.5 text-sm font-semibold text-danger"
                        aria-label={`Remover seção ${groupIndex + 1}`}
                      >
                        Remover seção
                      </button>
                    ) : null}
                  </div>

                  <ul className="space-y-3">
                    {group.items.map((item, itemIndex) => (
                      <li
                        key={item.key}
                        className="grid gap-2 rounded-xl border border-border/70 bg-surface p-3 sm:grid-cols-12"
                      >
                        <input
                          value={item.quantity ?? ""}
                          onChange={(event) =>
                            setIngredientGroups((current) =>
                              current.map((row, gIndex) =>
                                gIndex === groupIndex
                                  ? {
                                      ...row,
                                      items: row.items.map((entry, eIndex) =>
                                        eIndex === itemIndex
                                          ? { ...entry, quantity: event.target.value }
                                          : entry
                                      ),
                                    }
                                  : row
                              )
                            )
                          }
                          className={`${fieldClass} sm:col-span-2`}
                          placeholder="36"
                          aria-label={`Quantidade ${itemIndex + 1}`}
                        />
                        <input
                          value={item.unit ?? ""}
                          onChange={(event) =>
                            setIngredientGroups((current) =>
                              current.map((row, gIndex) =>
                                gIndex === groupIndex
                                  ? {
                                      ...row,
                                      items: row.items.map((entry, eIndex) =>
                                        eIndex === itemIndex
                                          ? { ...entry, unit: event.target.value }
                                          : entry
                                      ),
                                    }
                                  : row
                              )
                            )
                          }
                          className={`${fieldClass} sm:col-span-2`}
                          placeholder="g"
                          aria-label={`Unidade ${itemIndex + 1}`}
                        />
                        <input
                          value={item.name}
                          onChange={(event) =>
                            setIngredientGroups((current) =>
                              current.map((row, gIndex) =>
                                gIndex === groupIndex
                                  ? {
                                      ...row,
                                      items: row.items.map((entry, eIndex) =>
                                        eIndex === itemIndex
                                          ? { ...entry, name: event.target.value }
                                          : entry
                                      ),
                                    }
                                  : row
                              )
                            )
                          }
                          className={`${fieldClass} sm:col-span-5`}
                          placeholder="Nome do ingrediente"
                          aria-label={`Nome do ingrediente ${itemIndex + 1}`}
                        />
                        <div className="flex gap-1 sm:col-span-3">
                          <button
                            type="button"
                            onClick={() =>
                              setIngredientGroups((current) =>
                                current.map((row, gIndex) =>
                                  gIndex === groupIndex
                                    ? {
                                        ...row,
                                        items: moveArrayItem(row.items, itemIndex, itemIndex - 1),
                                      }
                                    : row
                                )
                              )
                            }
                            disabled={itemIndex === 0}
                            className="h-10 flex-1 rounded-lg border border-border text-sm font-semibold disabled:opacity-40"
                            aria-label="Subir ingrediente"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setIngredientGroups((current) =>
                                current.map((row, gIndex) =>
                                  gIndex === groupIndex
                                    ? {
                                        ...row,
                                        items: moveArrayItem(row.items, itemIndex, itemIndex + 1),
                                      }
                                    : row
                                )
                              )
                            }
                            disabled={itemIndex === group.items.length - 1}
                            className="h-10 flex-1 rounded-lg border border-border text-sm font-semibold disabled:opacity-40"
                            aria-label="Descer ingrediente"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setIngredientGroups((current) =>
                                current.map((row, gIndex) => {
                                  if (gIndex !== groupIndex) return row
                                  if (row.items.length === 1) {
                                    return { ...row, items: [emptyIngredient()] }
                                  }
                                  return {
                                    ...row,
                                    items: row.items.filter((_, eIndex) => eIndex !== itemIndex),
                                  }
                                })
                              )
                            }
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted"
                            aria-label={`Remover ingrediente ${itemIndex + 1}`}
                          >
                            <IconTrash className="h-4 w-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() =>
                      setIngredientGroups((current) =>
                        current.map((row, gIndex) =>
                          gIndex === groupIndex
                            ? { ...row, items: [...row.items, emptyIngredient()] }
                            : row
                        )
                      )
                    }
                    className="text-sm font-semibold text-accent hover:underline"
                  >
                    + Item nesta seção
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className={sectionClass} aria-labelledby="recipe-steps-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="recipe-steps-heading"
                  className="font-[family-name:var(--font-display)] text-base font-semibold"
                >
                  Modo de preparo
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Um passo por bloco. Timer opcional para o modo preparo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSteps((current) => [...current, emptyStep()])}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-semibold transition hover:bg-accent-soft/40"
                aria-label="Adicionar passo"
              >
                <IconPlus className="h-4 w-4" />
                Adicionar passo
              </button>
            </div>

            <ol className="space-y-3">
              {steps.map((item, index) => (
                <li
                  key={item.key}
                  className="rounded-xl border border-border/70 bg-background/50 p-4"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
                        {index + 1}
                      </span>
                      <span className="text-sm font-semibold">Passo {index + 1}</span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setSteps((current) => moveArrayItem(current, index, index - 1))}
                        disabled={index === 0}
                        className="h-8 w-8 rounded-lg border border-border text-sm font-semibold disabled:opacity-40"
                        aria-label={`Subir passo ${index + 1}`}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        onClick={() => setSteps((current) => moveArrayItem(current, index, index + 1))}
                        disabled={index === steps.length - 1}
                        className="h-8 w-8 rounded-lg border border-border text-sm font-semibold disabled:opacity-40"
                        aria-label={`Descer passo ${index + 1}`}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSteps((current) =>
                            current.length === 1
                              ? current
                              : current.filter((row) => row.key !== item.key)
                          )
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition hover:bg-accent-soft/40"
                        aria-label={`Remover passo ${index + 1}`}
                        tabIndex={0}
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={item.instruction}
                    onChange={(event) =>
                      setSteps((current) =>
                        current.map((row, rowIndex) =>
                          rowIndex === index ? { ...row, instruction: event.target.value } : row
                        )
                      )
                    }
                    className={`${fieldClass} min-h-24 resize-y`}
                    placeholder="Descreva o que fazer neste passo..."
                    aria-label={`Instrução do passo ${index + 1}`}
                  />

                  <label className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted">Timer (min)</span>
                    <input
                      type="number"
                      min={1}
                      value={item.timerMinutes ?? ""}
                      onChange={(event) =>
                        setSteps((current) =>
                          current.map((row, rowIndex) =>
                            rowIndex === index
                              ? {
                                  ...row,
                                  timerMinutes: event.target.value
                                    ? Number(event.target.value)
                                    : null,
                                }
                              : row
                          )
                        )
                      }
                      className={`${fieldClass} max-w-[7rem]`}
                      placeholder="—"
                      aria-label={`Timer do passo ${index + 1}`}
                    />
                  </label>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="hidden xl:block xl:sticky xl:top-24">
          <RecipeFormPreview {...previewProps} />
        </aside>
      </div>

      {error ? (
        <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="sticky bottom-0 z-10 -mx-1 border-t border-border/70 bg-background/95 px-1 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href={backHref}
            className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-accent-soft/40"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-60"
          >
            {isLoading ? "Salvando..." : isEditing ? "Salvar alterações" : "Criar receita"}
          </button>
        </div>
      </div>
    </form>
  )
}
