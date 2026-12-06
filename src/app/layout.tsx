import type { Metadata } from "next"
import { JetBrains_Mono, Manrope, Sora } from "next/font/google"
import { THEME_BOOTSTRAP_SCRIPT } from "@/lib/theme"
import "./globals.css"

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
})

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Nexo | Seu assistente pessoal",
  description: "Um hub pessoal com financeiro, estudos e mais módulos, tudo num nexo só.",
}

const RootLayout = ({ children }: LayoutProps<"/">) => {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${manrope.variable} ${sora.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {/*
          Aplica o tema salvo antes do primeiro desenho, para não piscar no claro.
          Vai como HTML cru (e não como <script> do React): o navegador executa o
          script de forma síncrona ao ler o HTML do servidor, e o React 19 não
          avisa "script tag while rendering" porque não cria o elemento no cliente.
          next/script (beforeInteractive) não serve aqui: ele enfileira o código e
          só roda depois que os chunks do Next carregam, causando flash.
        */}
        <div
          hidden
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `<script>${THEME_BOOTSTRAP_SCRIPT}</script>`,
          }}
        />
        {children}
      </body>
    </html>
  )
}

export default RootLayout
