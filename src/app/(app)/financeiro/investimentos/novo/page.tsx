import Link from "next/link"
import { CreateInvestmentForm } from "@/components/create-investment-form"

const NovoInvestimentoPage = () => {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border/80 bg-surface p-5 shadow-sm shadow-slate-200/40 md:p-6">
        <Link
          href="/financeiro/investimentos"
          className="text-sm font-medium text-accent hover:underline"
        >
          ← Voltar para investimentos
        </Link>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
          Novo investimento
        </h1>
        <p className="mt-1 text-sm text-muted">
          Escolha se quer investir um valor todo mês, chegar numa meta, ou
          descobrir quanto precisa juntar. A prévia atualiza na hora.
        </p>
      </section>

      <CreateInvestmentForm />
    </div>
  )
}

export default NovoInvestimentoPage
