import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  USER_COOKIE,
  clearAuthCookies,
  setRefreshedCookies,
} from "@/lib/auth-cookies"
import type { RefreshResponse } from "@/lib/types"

const publicPaths = ["/login", "/register"]

// Renova um pouco antes, para o token não vencer no meio da requisição
const EXPIRY_MARGIN_SECONDS = 30
const REFRESH_TIMEOUT_MS = 10000

// Só lê a validade; quem confere a assinatura é a API
const isAccessTokenStale = (token: string | undefined) => {
  if (!token) return true

  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
    const { exp } = JSON.parse(atob(payload)) as { exp?: unknown }
    if (typeof exp !== "number") return true
    return exp - EXPIRY_MARGIN_SECONDS <= Date.now() / 1000
  } catch {
    return true
  }
}

type RefreshResult =
  | { status: "refreshed"; data: RefreshResponse }
  | { status: "rejected" }
  | { status: "unavailable" }

const refreshSession = async (
  refreshToken: string | undefined
): Promise<RefreshResult> => {
  if (!refreshToken) return { status: "rejected" }

  const apiUrl = process.env.API_URL?.replace(/\/$/, "")
  if (!apiUrl) return { status: "unavailable" }

  try {
    const response = await fetch(`${apiUrl}/sessions/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
      signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
    })

    if (response.status === 400 || response.status === 401) {
      return { status: "rejected" }
    }
    if (!response.ok) return { status: "unavailable" }

    return {
      status: "refreshed",
      data: (await response.json()) as RefreshResponse,
    }
  } catch {
    return { status: "unavailable" }
  }
}

export const middleware = async (request: NextRequest) => {
  const { pathname } = request.nextUrl
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value
  const hasSession = Boolean(accessToken) || Boolean(refreshToken)

  const isPublicPath = publicPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
  const isApi = pathname.startsWith("/api/")

  if (pathname.startsWith("/api/auth/")) {
    return NextResponse.next()
  }

  const redirectToLogin = () => {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("from", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (!hasSession) {
    return isPublicPath || isApi ? NextResponse.next() : redirectToLogin()
  }

  // Server Components não gravam cookies, então a renovação acontece aqui
  const result = isAccessTokenStale(accessToken)
    ? await refreshSession(refreshToken)
    : null

  if (result?.status === "rejected") {
    // Rotas de API respondem o próprio 401
    if (isApi) return NextResponse.next()

    const response = isPublicPath ? NextResponse.next() : redirectToLogin()
    clearAuthCookies(response)
    return response
  }

  const redirectHome = isPublicPath
    ? NextResponse.redirect(new URL("/", request.url))
    : null

  if (result?.status !== "refreshed") {
    return redirectHome ?? NextResponse.next()
  }

  const session = {
    accessToken: result.data.access_token,
    user: result.data.user,
  }

  // A própria requisição já precisa enxergar o token novo
  request.cookies.set(ACCESS_TOKEN_COOKIE, session.accessToken)
  request.cookies.set(USER_COOKIE, JSON.stringify(session.user))

  const response =
    redirectHome ?? NextResponse.next({ request: { headers: request.headers } })
  setRefreshedCookies(response, session)
  return response
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
