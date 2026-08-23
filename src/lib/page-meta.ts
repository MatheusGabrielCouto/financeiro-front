import { IconCreditCard, IconDebts, IconTrendUp, IconUser } from "@/components/icons"
import type { IconComponent } from "@/lib/nav-registry"
import { findAreaByModuleId, findModuleByHref } from "@/lib/nav-registry"

export type PageCrumb = {
  label: string
  href?: string
  icon?: IconComponent
}

export type PageMeta = {
  title: string
  section: string
  crumbs: PageCrumb[]
}

const DIVIDAS_HREF = "/financeiro/dividas"
const CARTOES_HREF = "/financeiro/cartoes"
const INVESTIMENTOS_HREF = "/financeiro/investimentos"

export const getPageMeta = (pathname: string): PageMeta => {
  // Rotas dinâmicas/multi-nível que o registro plano de módulos não modela.
  if (pathname.startsWith("/financeiro/dividas/nova")) {
    return {
      title: "Nova dívida",
      section: "Dívidas",
      crumbs: [
        { label: "Dívidas", href: DIVIDAS_HREF, icon: IconDebts },
        { label: "Nova" },
      ],
    }
  }

  if (pathname.startsWith("/financeiro/dividas/")) {
    return {
      title: "Detalhe da dívida",
      section: "Dívidas",
      crumbs: [
        { label: "Dívidas", href: DIVIDAS_HREF, icon: IconDebts },
        { label: "Detalhe" },
      ],
    }
  }

  if (pathname.startsWith("/financeiro/cartoes/novo")) {
    return {
      title: "Novo cartão",
      section: "Dívidas",
      crumbs: [
        { label: "Cartões", href: CARTOES_HREF, icon: IconCreditCard },
        { label: "Novo" },
      ],
    }
  }

  if (pathname.startsWith("/financeiro/cartoes/")) {
    return {
      title: "Detalhe do cartão",
      section: "Dívidas",
      crumbs: [
        { label: "Cartões", href: CARTOES_HREF, icon: IconCreditCard },
        { label: "Detalhe" },
      ],
    }
  }

  if (pathname.startsWith("/financeiro/investimentos/novo")) {
    return {
      title: "Novo investimento",
      section: "Investimentos",
      crumbs: [
        { label: "Investimentos", href: INVESTIMENTOS_HREF, icon: IconTrendUp },
        { label: "Novo" },
      ],
    }
  }

  if (pathname.startsWith("/financeiro/investimentos/")) {
    return {
      title: "Detalhe do investimento",
      section: "Investimentos",
      crumbs: [
        { label: "Investimentos", href: INVESTIMENTOS_HREF, icon: IconTrendUp },
        { label: "Detalhe" },
      ],
    }
  }

  if (pathname.startsWith("/perfil")) {
    return {
      title: "Perfil",
      section: "Conta",
      crumbs: [{ label: "Perfil", icon: IconUser }],
    }
  }

  if (pathname.startsWith("/interno")) {
    return {
      title: "Ferramentas internas",
      section: "Interno",
      crumbs: [{ label: "Interno" }],
    }
  }

  const appModule = findModuleByHref(pathname)
  if (appModule) {
    const item =
      [...appModule.navItems]
        .filter(
          (navItem) =>
            pathname === navItem.href || pathname.startsWith(`${navItem.href}/`)
        )
        .sort((a, b) => b.href.length - a.href.length)[0] ?? appModule.navItems[0]
    const area = findAreaByModuleId(appModule.id)
    const isModuleRoot = item.href === appModule.href

    return {
      title: item.label,
      section: area?.label ?? appModule.label,
      crumbs: isModuleRoot
        ? [{ label: item.label, icon: item.icon }]
        : [
            { label: appModule.label, href: appModule.href, icon: appModule.icon },
            { label: item.label, icon: item.icon },
          ],
    }
  }

  return {
    title: "Nexo",
    section: "App",
    crumbs: [{ label: "Nexo" }],
  }
}
