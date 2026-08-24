import type { ComponentType } from "react"
import {
  IconBell,
  IconBudget,
  IconBuilding,
  IconCategory,
  IconCheck,
  IconCreditCard,
  IconDebts,
  IconInstallments,
  IconInsights,
  IconJournal,
  IconNotebook,
  IconOverview,
  IconPiggy,
  IconPill,
  IconPulse,
  IconRecipe,
  IconRecurring,
  IconReports,
  IconRoutine,
  IconSimulate,
  IconStudy,
  IconTarget,
  IconTransactions,
  IconTrendUp,
  IconUser,
} from "@/components/icons"

export type IconComponent = ComponentType<{ className?: string }>

export type ModuleAccentToken =
  | "violet"
  | "cyan"
  | "sky"
  | "indigo"
  | "fuchsia"
  | "rose"
  | "amber"
  | "orange"
  | "emerald"

export type NavItem = {
  href: string
  label: string
  icon: IconComponent
}

export type AppModule = {
  id: string
  label: string
  description: string
  icon: IconComponent
  accent: ModuleAccentToken
  href: string
  navItems: NavItem[]
}

export type Area = {
  id: string
  label: string
  icon: IconComponent
  homeHref: string
  modules: AppModule[]
}

export const AREAS: Area[] = [
  {
    id: "financeiro",
    label: "Financeiro",
    icon: IconOverview,
    homeHref: "/financeiro",
    modules: [
      {
        id: "visao-geral",
        label: "Visão geral",
        description: "Saldo, extrato e panorama do mês",
        icon: IconOverview,
        accent: "violet",
        href: "/financeiro",
        navItems: [
          { href: "/financeiro", label: "Início", icon: IconOverview },
          { href: "/financeiro/extrato", label: "Extrato", icon: IconTransactions },
          { href: "/financeiro/relatorios", label: "Relatórios", icon: IconReports },
          { href: "/financeiro/insights", label: "Insights", icon: IconInsights },
          { href: "/financeiro/notificacoes", label: "Atenção", icon: IconBell },
          { href: "/financeiro/fechamento", label: "Fechamento", icon: IconReports },
        ],
      },
      {
        id: "dividas",
        label: "Dívidas",
        description: "Parcelas, cartões e planejador",
        icon: IconDebts,
        accent: "rose",
        href: "/financeiro/dividas",
        navItems: [
          { href: "/financeiro/dividas", label: "Todas as dívidas", icon: IconDebts },
          { href: "/financeiro/parcelas", label: "A pagar este mês", icon: IconInstallments },
          { href: "/financeiro/calendario", label: "Calendário", icon: IconInstallments },
          { href: "/financeiro/cartoes", label: "Cartões", icon: IconCreditCard },
          { href: "/financeiro/planejador", label: "Planejador", icon: IconDebts },
          { href: "/financeiro/simulador", label: "Simulador", icon: IconSimulate },
        ],
      },
      {
        id: "planejamento",
        label: "Planejamento",
        description: "Orçamento, caixinhas e contas fixas",
        icon: IconBudget,
        accent: "amber",
        href: "/financeiro/planejamento",
        navItems: [
          { href: "/financeiro/planejamento", label: "Planilha", icon: IconReports },
          { href: "/financeiro/pra-pagar", label: "Pra pagar", icon: IconInstallments },
          { href: "/financeiro/gastos-previstos", label: "Gastos previstos", icon: IconInstallments },
          { href: "/financeiro/caixinhas", label: "Caixinhas", icon: IconPiggy },
          { href: "/financeiro/recorrentes", label: "Contas fixas", icon: IconRecurring },
          { href: "/financeiro/receitas-fixas", label: "Receitas fixas", icon: IconTransactions },
          { href: "/financeiro/orcamento", label: "Orçamento", icon: IconBudget },
          { href: "/financeiro/categorias", label: "Categorias", icon: IconCategory },
        ],
      },
      {
        id: "investimentos",
        label: "Investimentos",
        description: "Aportes mensais e rendimento",
        icon: IconTrendUp,
        accent: "emerald",
        href: "/financeiro/investimentos",
        navItems: [
          { href: "/financeiro/investimentos", label: "Meus investimentos", icon: IconTrendUp },
          { href: "/financeiro/investimentos/novo", label: "Novo investimento", icon: IconTarget },
        ],
      },
    ],
  },
  {
    id: "pessoal",
    label: "Pessoal",
    icon: IconUser,
    homeHref: "/pessoal",
    modules: [
      {
        id: "visao-geral-pessoal",
        label: "Início",
        description: "Seus módulos pessoais, num painel só",
        icon: IconOverview,
        accent: "violet",
        href: "/pessoal",
        navItems: [{ href: "/pessoal", label: "Início", icon: IconOverview }],
      },
      {
        id: "estudos",
        label: "Estudos",
        description: "Matérias e sessões de estudo",
        icon: IconStudy,
        accent: "sky",
        href: "/pessoal/estudos",
        navItems: [{ href: "/pessoal/estudos", label: "Estudos", icon: IconStudy }],
      },
      {
        id: "rotinas",
        label: "Rotinas",
        description: "Hábitos e check-in diário",
        icon: IconRoutine,
        accent: "emerald",
        href: "/pessoal/rotinas",
        navItems: [{ href: "/pessoal/rotinas", label: "Rotinas", icon: IconRoutine }],
      },
      {
        id: "diario",
        label: "Diário",
        description: "Notas rápidas do dia a dia",
        icon: IconJournal,
        accent: "indigo",
        href: "/pessoal/diario",
        navItems: [{ href: "/pessoal/diario", label: "Diário", icon: IconJournal }],
      },
      {
        id: "metas-pessoais",
        label: "Metas",
        description: "Progresso em metas não financeiras",
        icon: IconTarget,
        accent: "fuchsia",
        href: "/pessoal/metas-pessoais",
        navItems: [{ href: "/pessoal/metas-pessoais", label: "Metas", icon: IconTarget }],
      },
      {
        id: "remedios",
        label: "Remédios",
        description: "Doses e horários",
        icon: IconPill,
        accent: "orange",
        href: "/pessoal/remedios",
        navItems: [{ href: "/pessoal/remedios", label: "Remédios", icon: IconPill }],
      },
      {
        id: "receitas",
        label: "Receitas",
        description: "Livro de receitas com modo preparo",
        icon: IconRecipe,
        accent: "violet",
        href: "/pessoal/receitas",
        navItems: [
          { href: "/pessoal/receitas", label: "Receitas", icon: IconRecipe },
          { href: "/pessoal/receitas/listas", label: "Listas de compras", icon: IconCheck },
        ],
      },
      {
        id: "cadernos",
        label: "Cadernos",
        description: "Anotações e cadernos livres",
        icon: IconNotebook,
        accent: "cyan",
        href: "/pessoal/cadernos",
        navItems: [{ href: "/pessoal/cadernos", label: "Cadernos", icon: IconNotebook }],
      },
    ],
  },
  {
    id: "empresa",
    label: "Empresa",
    icon: IconBuilding,
    homeHref: "/empresa",
    modules: [
      {
        id: "visao-geral-empresa",
        label: "Visão geral",
        description: "Painel das aplicações da empresa",
        icon: IconBuilding,
        accent: "sky",
        href: "/empresa",
        navItems: [{ href: "/empresa", label: "Início", icon: IconBuilding }],
      },
      {
        id: "status-apps",
        label: "Status",
        description: "Saúde dos backends conectados",
        icon: IconPulse,
        accent: "cyan",
        href: "/empresa/status",
        navItems: [{ href: "/empresa/status", label: "Status", icon: IconPulse }],
      },
    ],
  },
]

export const ALL_MODULES: AppModule[] = AREAS.flatMap((area) => area.modules)

export const findAreaByModuleId = (moduleId: string): Area | undefined =>
  AREAS.find((area) => area.modules.some((appModule) => appModule.id === moduleId))

export const findModuleById = (moduleId: string): AppModule | undefined =>
  ALL_MODULES.find((appModule) => appModule.id === moduleId)

const isPathMatch = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

const AREA_HOME_HREFS = new Set(AREAS.map((area) => area.homeHref))

const ALL_NAV_HREFS = ALL_MODULES.flatMap((appModule) =>
  appModule.navItems.map((item) => item.href)
)

export const isNavItemActive = (pathname: string, href: string) => {
  const matches = AREA_HOME_HREFS.has(href)
    ? pathname === href
    : isPathMatch(pathname, href)

  if (!matches) return false

  return !ALL_NAV_HREFS.some(
    (other) =>
      other !== href &&
      other.length > href.length &&
      isPathMatch(pathname, other)
  )
}

export const findAreaByHref = (pathname: string): Area | undefined =>
  AREAS.find((area) => pathname === area.homeHref || pathname.startsWith(`${area.homeHref}/`))

export const findModuleByHref = (pathname: string): AppModule | undefined => {
  let best: AppModule | undefined
  let bestLength = -1
  for (const appModule of ALL_MODULES) {
    for (const item of appModule.navItems) {
      if (isPathMatch(pathname, item.href) && item.href.length > bestLength) {
        best = appModule
        bestLength = item.href.length
      }
    }
  }
  return best
}

export const findNavItem = (href: string): NavItem | undefined => {
  for (const appModule of ALL_MODULES) {
    const item = appModule.navItems.find((navItem) => navItem.href === href)
    if (item) return item
  }
  return undefined
}

export type CommandPaletteAction = {
  id: string
  title: string
  subtitle: string
  href: string
  keywords: string
  icon: IconComponent
  kind?: "navigate" | "quick-transaction"
}

const normalizeKeywords = (...parts: string[]) =>
  parts
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()

export const getCommandPaletteActions = (): CommandPaletteAction[] => {
  const byHref = new Map<string, CommandPaletteAction>()

  const addIfNewHref = (action: CommandPaletteAction) => {
    if (byHref.has(action.href)) return
    byHref.set(action.href, action)
  }

  for (const area of AREAS) {
    for (const appModule of area.modules) {
      for (const item of appModule.navItems) {
        addIfNewHref({
          id: `nav:${item.href}`,
          title: item.label,
          subtitle: `${area.label} · ${appModule.label}`,
          href: item.href,
          keywords: normalizeKeywords(
            item.label,
            appModule.label,
            area.label,
            item.href
          ),
          icon: item.icon,
        })
      }

      addIfNewHref({
        id: `module:${appModule.id}`,
        title: appModule.label,
        subtitle: `${area.label} · ${appModule.description}`,
        href: appModule.href,
        keywords: normalizeKeywords(
          appModule.label,
          appModule.description,
          area.label,
          appModule.id
        ),
        icon: appModule.icon,
      })
    }

    addIfNewHref({
      id: `area:${area.id}`,
      title: area.label,
      subtitle: "Área",
      href: area.homeHref,
      keywords: normalizeKeywords(area.label, area.id, "area"),
      icon: area.icon,
    })
  }

  const navActions = Array.from(byHref.values())

  const extras: CommandPaletteAction[] = [
    {
      id: "extra:nova-transacao",
      title: "Nova transação",
      subtitle: "Lançamento rápido",
      href: "/financeiro",
      keywords: normalizeKeywords(
        "nova transacao",
        "lancamento",
        "despesa",
        "entrada",
        "saida"
      ),
      icon: IconTransactions,
      kind: "quick-transaction",
    },
    {
      id: "extra:nova-receita",
      title: "Nova receita",
      subtitle: "Livro de receitas",
      href: "/pessoal/receitas/nova",
      keywords: normalizeKeywords("nova receita", "receitas", "cozinhar", "criar"),
      icon: IconRecipe,
    },
    {
      id: "extra:importar-receitas",
      title: "Importar receitas",
      subtitle: "Livro de receitas",
      href: "/pessoal/receitas/importar",
      keywords: normalizeKeywords("importar receitas", "json", "texto"),
      icon: IconRecipe,
    },
  ]

  return [...extras, ...navActions]
}
